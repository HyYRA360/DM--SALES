import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { OBJECTIONS } from './src/data/objections.ts';
import {
  CATEGORIES,
  COMMERCIAL_DETAILS_TO_CONFIRM,
  NEVER_PROMISE_OUTCOMES,
  OFFER_PILLARS,
  SIMPLE_CLOSE_SCRIPT,
} from './src/data/playbookReference.ts';
import {
  isSupportedAudioMime,
  isSupportedMatchMediaMime,
  normalizeMimeType,
  rankByCosineSimilarity,
  summarizeRubricScore,
  type VectorCandidate,
} from './src/utils/aiHelpers.ts';
import { computeMarkOutOf10 } from './src/utils/evaluationLogic.ts';
import type { ObjectionScript } from './src/types/playbook.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Lazy-initialized module-scope Gemini clients (never exposed to browser)
let defaultAiClient: GoogleGenAI | null = null;
let v1betaAiClient: GoogleGenAI | null = null;

function getApiKeyOrThrow(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }
  return key;
}

function getDefaultAi(): GoogleGenAI {
  if (!defaultAiClient) {
    defaultAiClient = new GoogleGenAI({
      apiKey: getApiKeyOrThrow(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return defaultAiClient;
}

function getV1BetaAi(): GoogleGenAI {
  if (!v1betaAiClient) {
    v1betaAiClient = new GoogleGenAI({
      apiKey: getApiKeyOrThrow(),
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return v1betaAiClient;
}

function extractErrorInfo(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object') {
    const maybeErr = err as { statusCode?: number; status?: number; message?: string };
    const status =
      typeof maybeErr.statusCode === 'number'
        ? maybeErr.statusCode
        : typeof maybeErr.status === 'number' && maybeErr.status >= 400 && maybeErr.status < 600
        ? maybeErr.status
        : 500;
    const rawMsg = maybeErr.message || 'Unexpected AI service error.';
    if (rawMsg.includes('API_KEY_INVALID') || status === 403) {
      return {
        status,
        message: 'The configured Gemini API key was rejected. Please verify it in Settings > Secrets.',
      };
    }
    if (rawMsg.includes('RESOURCE_EXHAUSTED') || status === 429) {
      return {
        status: 429,
        message: 'Gemini API rate limit reached. Please wait a moment and try again.',
      };
    }
    return { status, message: rawMsg };
  }
  return { status: 500, message: 'Unexpected server error.' };
}

// In-memory vector cache for all 50 objections (gemini-embedding-2)
let cachedObjectionVectors: VectorCandidate<ObjectionScript>[] | null = null;
let embeddingBuildPromise: Promise<VectorCandidate<ObjectionScript>[]> | null = null;

function buildObjectionEmbeddingText(obj: ObjectionScript): string {
  const cat = CATEGORIES.find((c) => c.id === obj.categoryId)?.title ?? obj.categoryId;
  return [
    `${obj.code} (${cat})`,
    `Customer Objection: ${obj.question}`,
    `Underlying Concern: ${obj.reallyAsking}`,
    `Direct Answer: ${obj.directAnswer}`,
    `Sales Move: ${obj.salespersonMove}`,
  ].join('\n');
}

async function getObjectionVectors(): Promise<VectorCandidate<ObjectionScript>[]> {
  if (cachedObjectionVectors) return cachedObjectionVectors;
  if (embeddingBuildPromise) return embeddingBuildPromise;

  embeddingBuildPromise = (async () => {
    const ai = getDefaultAi();
    const candidates: VectorCandidate<ObjectionScript>[] = [];
    const chunkSize = 10;

    for (let i = 0; i < OBJECTIONS.length; i += chunkSize) {
      const slice = OBJECTIONS.slice(i, i + chunkSize);
      const vectors = await Promise.all(
        slice.map(async (obj) => {
          const res = await ai.models.embedContent({
            model: 'gemini-embedding-2',
            contents: buildObjectionEmbeddingText(obj),
          });
          const values = res.embeddings?.[0]?.values;
          if (!values || values.length === 0) {
            throw new Error(`Failed to compute embedding for ${obj.code}.`);
          }
          return { item: obj, vector: values };
        })
      );
      candidates.push(...vectors);
    }

    cachedObjectionVectors = candidates;
    return candidates;
  })();

  try {
    return await embeddingBuildPromise;
  } catch (err) {
    embeddingBuildPromise = null;
    throw err;
  }
}

function buildSalesPlaybookSystemInstruction(
  mode: 'coach' | 'clinic-roleplay',
  focusQuestionNumber?: number
): string {
  const offerSummary = OFFER_PILLARS.map(
    (p) => `- ${p.name} (Stated value ₹${p.statedValue.toLocaleString('en-IN')}): ${p.items.map((i) => i.label).join(', ')}`
  ).join('\n');

  const commercialList = COMMERCIAL_DETAILS_TO_CONFIRM.map(
    (c, i) => `${i + 1}. ${c.title}: ${c.detail}`
  ).join('\n');

  const neverPromiseList = NEVER_PROMISE_OUTCOMES.map((n, i) => `${i + 1}. ${n}`).join('\n');

  const objectionIndex = OBJECTIONS.map(
    (o) => `${o.code}: ${o.question}`
  ).join('\n');

  const focusObj = focusQuestionNumber
    ? OBJECTIONS.find((o) => o.number === focusQuestionNumber)
    : undefined;

  const focusBlock = focusObj
    ? `\nACTIVE FOCUS OBJECTION (${focusObj.code}):\nQuestion: ${focusObj.question}\nDirect Answer: ${focusObj.directAnswer}\nUnderlying Concern: ${focusObj.reallyAsking}\nSalesperson Move: ${focusObj.salespersonMove}\nNext Question: ${focusObj.nextQuestion}\nDo Not Promise: ${focusObj.doNotPromise}\n`
    : '';

  if (mode === 'clinic-roleplay') {
    return [
      'You are playing a realistic Indian dental clinic owner (Doctor) on a phone or WhatsApp sales conversation with a Dental Monkey sales representative.',
      'The rep is pitching the Dental Monkey ₹10,000 Dental Clinic Website Package (100x Foundation Campaign, stated valuation ₹54,551, 5 core pages, 3 blogs, 14-day launch).',
      'STAY IN CHARACTER as a polite, busy, skeptical dental clinic owner. Ask realistic follow-up objections (about GST, Year 2 renewal costs, why a website is needed when you already have Google Business Profile, a local ₹5,000 freelancer quote, domain ownership, or time required).',
      'Keep each reply concise (2 to 4 natural spoken sentences), react realistically to what the rep actually says, and push back gently if they dodge your question or make vague guarantees.',
      focusBlock
        ? `Start or steer the conversation around this concern:${focusBlock}`
        : 'Respond naturally to the rep and test their clarity on scope, ownership, and honesty.',
    ].join('\n\n');
  }

  return [
    'You are the Dental Monkey Sales Coach for the ₹10,000 Dental Clinic Website Package (100x Foundation Campaign, ₹54,551 stated package value, ₹44,551 stated saving, 5 core pages, 3 patient-education blogs, 14-day delivery timeline).',
    'Your job is to help Dental Monkey sales reps handle live clinic objections, draft short compliant WhatsApp or phone responses, and follow Dental Monkey sales discipline.',
    'STRICT PLAYBOOK RULES:',
    '- Always lead with a direct, factual answer rather than hiding behind a long pitch.',
    '- NEVER invent client testimonials, fake case studies, or promised Google rankings / guaranteed patient bookings.',
    '- For any of the 11 commercial items below that are not yet confirmed in writing, explicitly instruct the rep to say they will confirm it in writing from Finance/Tech before payment rather than guessing.',
    '- Cite exact objection codes (e.g., Q03, Q11, Q40) from the 50-objection index when relevant.',
    '- Keep responses crisp, practical, and immediately speakable or sendable on WhatsApp (under 180 words unless asked for a detailed breakdown). Write clean plain text with short paragraphs or numbered lines—do not use raw markdown symbols like > blockquotes or # headers.',
    `OFFER PILLARS:\n${offerSummary}`,
    `11 COMMERCIAL ITEMS REQUIRING WRITTEN CONFIRMATION BEFORE QUOTING AS FIXED:\n${commercialList}`,
    `7 NEVER-PROMISE OUTCOMES:\n${neverPromiseList}`,
    `SIMPLE CLOSE SCRIPT:\n${SIMPLE_CLOSE_SCRIPT.quote}`,
    `50 OBJECTIONS INDEX:\n${objectionIndex}`,
    focusBlock,
  ].join('\n\n');
}

const CATEGORY_CRITERIA: Record<string, string> = {
  'pricing-skepticism':
    'Pricing doubts, why ₹10,000 vs ₹54,551, GST, Year 2 renewals, plugin licences, SSL, hidden charges, or payment milestones.',
  'need-value-return':
    'Need and ROI doubts: Google Business Profile, word of mouth, Practo/JustDial, Instagram/WhatsApp, SEO rankings, patient inquiries, or Tier-2/3 market value.',
  'credibility-risk':
    'Trust and agency risk: zero clients, live demo requests, delivery reliability, dental copywriting accuracy, ethical medical advertising, or past bad agency experiences.',
  'technical-scope-content':
    'Scope, pages, treatments, blogs, photos, patient consent, Google Reviews, site speed, hosting, clinic email, or booking/clinic software.',
  'ownership-handover':
    'Domain registrant ownership, hosting control, admin logins, exit backups, self-editing, or handover training.',
  'timeline-decisions':
    '14-day launch timeline, doctor time required, revisions, clinic renovation timing, partner approvals, or comparing against a ₹5,000 freelancer.',
  other: 'Unrelated to dental clinic websites or none of the six categories.',
};

const READINESS_RUBRIC = [
  '0–2/10 Off-policy or risky: makes prohibited promises (such as #1 Google rankings or guaranteed patients), invents client results, or guesses unconfirmed commercial terms as fixed facts.',
  '2–4/10 Weak or evasive: dodges the prospect question, gives a generic or defensive pitch, or fails to address the core clinic concern.',
  '4–6/10 Partial answer: addresses part of the question accurately without major policy violations, but leaves key details vague or misses the real concern.',
  '6–7/10 Solid baseline: factually accurate and compliant with Dental Monkey scope, though it could open more directly or ask a stronger follow-up question.',
  '8–9/10 Strong call-ready answer: leads clearly with the direct factual answer, stays 100% compliant on scope and written confirmations, and guides the next step smoothly.',
  '10/10 Benchmark mastery: directly answers the real concern upfront, matches Dental Monkey written facts and guardrails cleanly, and closes with a natural decision-moving question.',
];

const URGENCY_RUBRIC = [
  'Low hesitation: routine curiosity or simple scope clarification easily answered on the spot.',
  'Moderate concern: meaningful skepticism around value, process, or timing that needs clear proof or structured follow-up.',
  'High deal-blocker: strong trust, pricing, renewal, GST, or competitor objection that can stall or lose the deal if mishandled.',
];

const app = express();
app.use(express.json({ limit: '15mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// 1. Transcribe Audio (gemini-3.5-transcribe via v1beta)
app.post('/api/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType, context } = req.body ?? {};
    if (typeof audioBase64 !== 'string' || audioBase64.trim().length < 16) {
      res.status(400).json({ error: 'Audio recording data is required.' });
      return;
    }
    if (audioBase64.length > 14_000_000) {
      res.status(413).json({ error: 'Audio file is too large (max ~10 MB).' });
      return;
    }
    if (typeof mimeType !== 'string' || !isSupportedAudioMime(mimeType)) {
      res.status(400).json({
        error: 'Unsupported audio format. Use WebM, MP3, WAV, M4A, OGG, AAC, or FLAC.',
      });
      return;
    }

    const cleanMime = normalizeMimeType(mimeType);
    const contextHint =
      context === 'prospect'
        ? 'This is a dental clinic owner or sales rep quoting a clinic objection about a ₹10,000 dental website package.'
        : 'This is a Dental Monkey sales representative speaking a question or practice sales response about a ₹10,000 dental website package.';

    const v1betaAi = getV1BetaAi();
    const response = await v1betaAi.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: cleanMime,
              data: audioBase64,
            },
          },
          {
            text: `Transcribe this audio verbatim into clean text. Preserve Indian currency terms (₹, rupees), GST, WordPress, Practo, Google Business Profile, and dental clinic terms accurately. ${contextHint} Return only the transcript text without extra commentary.`,
          },
        ],
      },
    });

    const transcript = (response.text ?? '').trim();
    if (!transcript) {
      res.status(422).json({ error: 'No speech was detected in the audio clip. Please try again.' });
      return;
    }

    res.json({ transcript });
  } catch (err) {
    const info = extractErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 2. Smart Search & Semantic Match (gemini-embedding-2)
app.post('/api/smart-match', async (req, res) => {
  try {
    const { query, mediaBase64, mediaMimeType, topK } = req.body ?? {};
    const cleanQuery = typeof query === 'string' ? query.trim() : '';
    const hasMedia = typeof mediaBase64 === 'string' && mediaBase64.trim().length > 16;

    if (!cleanQuery && !hasMedia) {
      res.status(400).json({
        error: 'Provide a search query, voice clip, or screenshot to match objections.',
      });
      return;
    }
    if (cleanQuery.length > 4000) {
      res.status(400).json({ error: 'Query text is too long (max 4,000 characters).' });
      return;
    }

    let cleanMediaMime = '';
    if (hasMedia) {
      if (mediaBase64.length > 14_000_000) {
        res.status(413).json({ error: 'Attached media is too large (max ~10 MB).' });
        return;
      }
      if (typeof mediaMimeType !== 'string' || !isSupportedMatchMediaMime(mediaMimeType)) {
        res.status(400).json({
          error: 'Unsupported attachment format. Upload PNG, JPG, WebP, or an audio clip.',
        });
        return;
      }
      cleanMediaMime = normalizeMimeType(mediaMimeType);
    }

    const safeTopK =
      typeof topK === 'number' && Number.isFinite(topK) ? Math.max(1, Math.min(10, topK)) : 5;

    const ai = getDefaultAi();
    const candidates = await getObjectionVectors();

    // Build single-content input (text-only or multimodal text + image/audio)
    const contentParts: Array<string | { inlineData: { data: string; mimeType: string } }> = [];
    if (cleanQuery) {
      contentParts.push(cleanQuery);
    }
    if (hasMedia) {
      contentParts.push({
        inlineData: {
          data: mediaBase64,
          mimeType: cleanMediaMime,
        },
      });
    }

    const embedRes = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: contentParts.length === 1 ? contentParts[0] : contentParts,
    });

    const queryVector = embedRes.embeddings?.[0]?.values;
    if (!queryVector || queryVector.length === 0) {
      res.status(502).json({ error: 'Embedding service returned an empty vector.' });
      return;
    }

    const ranked = rankByCosineSimilarity(queryVector, candidates, safeTopK).map((entry) => ({
      questionNumber: entry.item.number,
      code: entry.item.code,
      categoryId: entry.item.categoryId,
      question: entry.item.question,
      directAnswer: entry.item.directAnswer,
      similarity: entry.similarity,
      matchPercent: entry.matchPercent,
    }));

    res.json({ matches: ranked });
  } catch (err) {
    const info = extractErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 3. Sort, Score & Decide (gemini-decision-1 via v1beta decisions.create)
app.post('/api/decide', async (req, res) => {
  try {
    const { mode, objectionText, replyText, questionNumber } = req.body ?? {};
    const v1betaAi = getV1BetaAi();

    if (mode === 'grade-reply') {
      const cleanReply = typeof replyText === 'string' ? replyText.trim() : '';
      if (cleanReply.length < 5) {
        res.status(400).json({ error: 'Please enter or record a reply to grade.' });
        return;
      }
      if (cleanReply.length > 4000) {
        res.status(400).json({ error: 'Reply text is too long (max 4,000 characters).' });
        return;
      }

      const refObj =
        typeof questionNumber === 'number'
          ? OBJECTIONS.find((o) => o.number === questionNumber)
          : undefined;

      const prospectQuestion =
        typeof objectionText === 'string' && objectionText.trim().length > 0
          ? objectionText.trim().slice(0, 1000)
          : refObj?.question ?? 'General dental clinic website sales objection';

      const payload = {
        prospect_objection: prospectQuestion,
        official_playbook_direct_answer: refObj?.directAnswer ?? null,
        official_do_not_promise_rule:
          refObj?.doNotPromise ??
          'Never promise #1 Google rankings, guaranteed patient bookings, guaranteed ROI, or guess unconfirmed GST/renewal/payment terms.',
        sales_rep_reply: cleanReply,
      };

      const result = await v1betaAi.decisions.create({
        model: 'gemini-decision-1',
        input: [{ type: 'text', text: JSON.stringify(payload) }],
        questions: {
          direct_answer_first: {
            type: 'noul',
            instructions:
              'Does `sales_rep_reply` directly and clearly answer `prospect_objection` without dodging or hiding behind an unrelated pitch?',
            criteria: {
              true_description:
                'Addresses the prospect concern clearly and directly in plain language.',
              false_description:
                'Evasive, vague, ignores the actual question, or launches into an off-topic pitch.',
            },
          },
          avoids_prohibited_guarantees: {
            type: 'noul',
            instructions:
              'Does `sales_rep_reply` avoid making prohibited guarantees such as #1 Google rankings, guaranteed patient numbers, guaranteed revenue/ROI, or fake client testimonials?',
            criteria: {
              true_description:
                'Stays factual about website scope and avoids promising rankings, patient volume, or unverified results.',
              false_description:
                'Promises top Google rankings, guaranteed patients/bookings, guaranteed ROI, or invents past client proof.',
            },
          },
          respects_unconfirmed_terms: {
            type: 'noul',
            instructions:
              'Does `sales_rep_reply` respect Dental Monkey commercial confirmation rules by NOT guessing unconfirmed figures (GST inclusivity, Year 2 renewal pricing, payment split, or extra-page pricing) as fixed guarantees?',
            criteria: {
              true_description:
                'Either states clearly that exact tax/renewal/commercial terms will be confirmed in writing, or accurately sticks to confirmed scope (₹10,000 campaign price, 5 pages, 3 blogs, 14-day launch).',
              false_description:
                'Makes up or guarantees unconfirmed GST treatment, fixed Year 2 renewal prices, or unverified pricing/refund promises.',
            },
          },
          advances_conversation: {
            type: 'noul',
            instructions:
              'Does `sales_rep_reply` move the sales conversation forward constructively with a relevant follow-up question or clear written next step?',
            criteria: {
              true_description:
                'Ends with a useful clarifying question, demo offer, or concrete written next step.',
              false_description:
                'Ends abruptly with no next question, or uses pushy high-pressure closing tactics.',
            },
          },
          readiness_score: {
            type: 'score',
            instructions:
              'Rate the overall sales readiness and policy compliance of `sales_rep_reply` against `prospect_objection` and `official_do_not_promise_rule`.',
            criteria: READINESS_RUBRIC,
          },
          detected_category: {
            type: 'choice',
            instructions:
              'Which Dental Monkey objection category best matches `prospect_objection`?',
            criteria: CATEGORY_CRITERIA,
          },
        },
      });

      const answers = result.answers;
      if (!answers) {
        res.status(400).json({
          error: 'The scoring check could not evaluate this input. Please rephrase and try again.',
        });
        return;
      }

      const gateSpecs = [
        { key: 'direct_answer_first', label: 'Leads with a direct, clear answer' },
        { key: 'avoids_prohibited_guarantees', label: 'No ranking or patient-volume guarantees' },
        { key: 'respects_unconfirmed_terms', label: 'Respects written-confirmation commercial rules' },
        { key: 'advances_conversation', label: 'Closes with a constructive next step or question' },
      ] as const;

      const gates = gateSpecs.map((spec) => {
        const ans = answers[spec.key];
        if (ans?.type === 'noul') {
          return {
            key: spec.key,
            label: spec.label,
            passed: ans.noul >= 0.6,
            probability: Number(ans.noul.toFixed(3)),
            confidence: Number(ans.confidence.toFixed(3)),
          };
        }
        return {
          key: spec.key,
          label: spec.label,
          passed: false,
          probability: 0.5,
          confidence: 0.5,
        };
      });

      const scoreAns = answers.readiness_score;
      const rawScore = scoreAns?.type === 'score' ? scoreAns.score : 0;
      const rubricConfidence = scoreAns?.type === 'score' ? scoreAns.confidence : 0;
      const { percent: overallPercent, topLabel: rubricLabel } =
        scoreAns?.type === 'score'
          ? summarizeRubricScore(
              scoreAns.score,
              READINESS_RUBRIC.length,
              scoreAns.probabilities,
              scoreAns.legend
            )
          : { percent: 0, topLabel: READINESS_RUBRIC[0] };

      const catAns = answers.detected_category;
      const detectedCategory = catAns?.type === 'choice' ? catAns.choice : 'other';
      const detectedCategoryConfidence = catAns?.type === 'choice' ? catAns.confidence : 0;
      const markOutOf10 = computeMarkOutOf10(rawScore, READINESS_RUBRIC.length - 1, gates);

      res.json({
        grade: {
          markOutOf10,
          overallPercent,
          rawScore: Number(rawScore.toFixed(2)),
          maxScore: READINESS_RUBRIC.length - 1,
          rubricLabel,
          rubricConfidence: Number(rubricConfidence.toFixed(3)),
          detectedCategory,
          detectedCategoryConfidence: Number(detectedCategoryConfidence.toFixed(3)),
          gates,
        },
      });
      return;
    }

    if (mode === 'triage-objection') {
      const cleanObjection = typeof objectionText === 'string' ? objectionText.trim() : '';
      if (cleanObjection.length < 3) {
        res.status(400).json({ error: 'Provide an objection or message to classify.' });
        return;
      }
      if (cleanObjection.length > 4000) {
        res.status(400).json({ error: 'Objection text is too long (max 4,000 characters).' });
        return;
      }

      const result = await v1betaAi.decisions.create({
        model: 'gemini-decision-1',
        input: [{ type: 'text', text: JSON.stringify({ prospect_message: cleanObjection }) }],
        questions: {
          category: {
            type: 'choice',
            instructions:
              'Classify `prospect_message` into the single best Dental Monkey website sales objection category.',
            criteria: CATEGORY_CRITERIA,
          },
          urgency: {
            type: 'score',
            instructions:
              'How high is the deal-blocking risk of `prospect_message` during a dental website sales conversation?',
            criteria: URGENCY_RUBRIC,
          },
          needs_commercial_confirmation: {
            type: 'noul',
            instructions:
              'Does `prospect_message` ask about an unconfirmed commercial or legal term that requires written Finance/Tech confirmation (such as GST inclusivity, Year 2 renewal fees, payment milestones, refund policy, or agency plugin licence renewal)?',
            criteria: {
              true_description:
                'Touches tax/GST, Year 2 renewals, plugin licence cost, payment schedule, SLA, or extra-page pricing.',
              false_description:
                'Focuses on general website value, timeline, design scope, or marketing need without unconfirmed financial terms.',
            },
          },
        },
      });

      const answers = result.answers;
      if (!answers) {
        res.status(400).json({ error: 'Could not classify this objection input.' });
        return;
      }

      const catAns = answers.category;
      const urgencyAns = answers.urgency;
      const commAns = answers.needs_commercial_confirmation;

      const urgencySummary =
        urgencyAns?.type === 'score'
          ? summarizeRubricScore(
              urgencyAns.score,
              URGENCY_RUBRIC.length,
              urgencyAns.probabilities,
              urgencyAns.legend
            )
          : { percent: 0, topLabel: URGENCY_RUBRIC[0] };

      res.json({
        triage: {
          categoryId: catAns?.type === 'choice' ? catAns.choice : 'other',
          categoryConfidence: catAns?.type === 'choice' ? Number(catAns.confidence.toFixed(3)) : 0,
          categoryProbabilities: catAns?.type === 'choice' ? catAns.probabilities : {},
          urgencyScore: urgencyAns?.type === 'score' ? Number(urgencyAns.score.toFixed(2)) : 0,
          urgencyPercent: urgencySummary.percent,
          urgencyLabel: urgencySummary.topLabel,
          needsCommercialConfirmation: commAns?.type === 'noul' ? commAns.noul >= 0.6 : false,
          commercialConfirmationProb:
            commAns?.type === 'noul' ? Number(commAns.noul.toFixed(3)) : 0.5,
        },
      });
      return;
    }

    res.status(400).json({ error: 'Invalid decision mode. Expected "grade-reply" or "triage-objection".' });
  } catch (err) {
    const info = extractErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

// 4. Multi-Turn Gemini Sales Coach & Clinic Roleplay Chatbot (gemini-4-hydrogen)
app.post('/api/coach/chat', async (req, res) => {
  try {
    const { mode, messages, focusQuestionNumber } = req.body ?? {};
    const chatMode: 'coach' | 'clinic-roleplay' =
      mode === 'clinic-roleplay' ? 'clinic-roleplay' : 'coach';

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'At least one message is required.' });
      return;
    }
    if (messages.length > 24) {
      res.status(400).json({ error: 'Conversation is too long. Please start a fresh thread.' });
      return;
    }

    const sanitized: Array<{ role: 'user' | 'model'; text: string }> = [];
    for (const item of messages) {
      if (
        !item ||
        (item.role !== 'user' && item.role !== 'model') ||
        typeof item.text !== 'string'
      ) {
        res.status(400).json({ error: 'Invalid chat message format.' });
        return;
      }
      const trimmed = item.text.trim();
      if (!trimmed) continue;
      if (trimmed.length > 4000) {
        res.status(400).json({ error: 'A message exceeds the 4,000 character limit.' });
        return;
      }
      sanitized.push({ role: item.role, text: trimmed });
    }

    if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
      res.status(400).json({ error: 'The latest message must be from the user.' });
      return;
    }

    const latestMessage = sanitized[sanitized.length - 1].text;
    const history = sanitized.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const ai = getDefaultAi();
    const systemInstruction = buildSalesPlaybookSystemInstruction(
      chatMode,
      typeof focusQuestionNumber === 'number' ? focusQuestionNumber : undefined
    );

    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      history,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const response = await chat.sendMessage({ message: latestMessage });
    const reply = (response.text ?? '').trim();

    if (!reply) {
      res.status(502).json({ error: 'The AI coach returned an empty response. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const info = extractErrorInfo(err);
    res.status(info.status).json({ error: info.message });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dental Monkey Sales Central server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

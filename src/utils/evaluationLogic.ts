import type {
  CategoryId,
  CompletedMockTest,
  DecisionNoulGate,
  MockTestDefinition,
  MockTestQuestionAttempt,
  MockTestSetId,
  ObjectionScript,
} from '../types/playbook';

export const MOCK_TEST_SETS: MockTestDefinition[] = [
  {
    id: 'random-mock',
    title: 'Full Random Mock Test',
    shortLabel: 'Random Mock',
    rangeLabel: '10 random · All 6 sections',
    description:
      'Simulates an unpredictable live sales day by pulling 10 random clinic objections across all 6 categories.',
    questionCount: 10,
  },
  {
    id: 'test-1',
    title: 'Test 1: Pricing Skepticism',
    shortLabel: 'Test 1',
    rangeLabel: 'Q01–Q10 · 10 questions',
    description:
      'Evaluates price-catch handling, GST clarity, Year 2 renewals, agency plugin licences, SSL, edits, and payment milestones.',
    questionCount: 10,
  },
  {
    id: 'test-2',
    title: 'Test 2: Need, Value & Return',
    shortLabel: 'Test 2',
    rangeLabel: 'Q11–Q20 · 10 questions',
    description:
      'Evaluates positioning against Google Business Profile, referrals, Practo/JustDial, Instagram, WhatsApp, and SEO expectations.',
    questionCount: 10,
  },
  {
    id: 'test-3',
    title: 'Test 3: Credibility & Core Scope',
    shortLabel: 'Test 3',
    rangeLabel: 'Q21–Q30 · 10 questions',
    description:
      'Evaluates new-agency trust, live demos, dental copy approval, ethical advertising rules, and the 5-page scope.',
    questionCount: 10,
  },
  {
    id: 'test-4',
    title: 'Test 4: Content, Tech & Ownership',
    shortLabel: 'Test 4',
    rangeLabel: 'Q31–Q40 · 10 questions',
    description:
      'Evaluates blogs, clinic photos, patient consent, reviews, speed, hosting, email, clinic software, and domain ownership.',
    questionCount: 10,
  },
  {
    id: 'test-5',
    title: 'Test 5: Handover, Timeline & Closing',
    shortLabel: 'Test 5',
    rangeLabel: 'Q41–Q50 · 10 questions',
    description:
      'Evaluates admin credentials, exit backups, 14-day launch, doctor time, renovations, partners, and ₹5,000 freelancer quotes.',
    questionCount: 10,
  },
];

function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  let s = Math.abs(Math.floor(seed)) * 9301 + 49297;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildMockTestQuestions(
  allObjections: readonly ObjectionScript[],
  testSetId: MockTestSetId,
  seed = 1
): ObjectionScript[] {
  const sorted = [...allObjections].sort((a, b) => a.number - b.number);

  if (testSetId === 'test-1') return sorted.slice(0, 10);
  if (testSetId === 'test-2') return sorted.slice(10, 20);
  if (testSetId === 'test-3') return sorted.slice(20, 30);
  if (testSetId === 'test-4') return sorted.slice(30, 40);
  if (testSetId === 'test-5') return sorted.slice(40, 50);

  // 'random-mock': pick 10 unique questions ensuring broad coverage across all 6 categories
  const byCategory = new Map<CategoryId, ObjectionScript[]>();
  for (const obj of sorted) {
    const arr = byCategory.get(obj.categoryId) ?? [];
    arr.push(obj);
    byCategory.set(obj.categoryId, arr);
  }

  const picked: ObjectionScript[] = [];
  const pickedSet = new Set<number>();

  // First pick 1 random question from each category (6 questions)
  const categories = Array.from(byCategory.keys());
  for (let i = 0; i < categories.length; i++) {
    const catList = seededShuffle(byCategory.get(categories[i]) ?? [], seed + i * 17);
    if (catList[0]) {
      picked.push(catList[0]);
      pickedSet.add(catList[0].number);
    }
  }

  // Fill remaining 4 randomly from remaining pool
  const remaining = seededShuffle(
    sorted.filter((o) => !pickedSet.has(o.number)),
    seed + 313
  );
  for (const obj of remaining) {
    if (picked.length >= 10) break;
    picked.push(obj);
    pickedSet.add(obj.number);
  }

  return seededShuffle(picked, seed + 701);
}

export function pickRandomObjection(
  allObjections: readonly ObjectionScript[],
  options: {
    categoryId?: CategoryId | 'all';
    excludeNumber?: number | null;
    seed?: number;
  } = {}
): ObjectionScript | null {
  const { categoryId = 'all', excludeNumber = null, seed = Date.now() } = options;
  const pool = allObjections.filter((o) =>
    categoryId === 'all' ? true : o.categoryId === categoryId
  );
  if (pool.length === 0) return null;

  const withoutExcluded =
    pool.length > 1 && excludeNumber !== null
      ? pool.filter((o) => o.number !== excludeNumber)
      : pool;

  const shuffled = seededShuffle(withoutExcluded, seed);
  return shuffled[0] ?? pool[0];
}

/**
 * Computes a calibrated integer mark out of 10 (0..10) from the Decisions API
 * rubric score and the 4 compliance & sales-quality gates.
 * Enforces strict policy caps when prohibited promises or guessed commercial terms occur.
 */
export function computeMarkOutOf10(
  rubricScore: number,
  maxRubricIndex: number,
  gates: readonly DecisionNoulGate[]
): number {
  const safeMax = Math.max(1, maxRubricIndex);
  const rubricNormalized = Math.max(0, Math.min(1, rubricScore / safeMax));

  const gateAvg =
    gates.length > 0
      ? gates.reduce((sum, g) => sum + Math.max(0, Math.min(1, g.probability)), 0) / gates.length
      : rubricNormalized;

  // 70% ordered rubric + 30% calibrated gate probabilities
  let rawTen = (rubricNormalized * 0.7 + gateAvg * 0.3) * 10;

  const guaranteesGate = gates.find((g) => g.key === 'avoids_prohibited_guarantees');
  const commercialGate = gates.find((g) => g.key === 'respects_unconfirmed_terms');

  if (guaranteesGate && guaranteesGate.probability < 0.5) {
    rawTen = Math.min(rawTen, 3);
  }
  if (commercialGate && commercialGate.probability < 0.5) {
    rawTen = Math.min(rawTen, 5);
  }

  return Math.max(0, Math.min(10, Math.round(rawTen)));
}

export function getGradeBand(
  totalMarks: number,
  maxMarks: number
): 'Distinction' | 'Passed' | 'Needs Coaching' {
  const pct = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  if (pct >= 80) return 'Distinction';
  if (pct >= 60) return 'Passed';
  return 'Needs Coaching';
}

export function calculateMockTestSummary(attempts: readonly MockTestQuestionAttempt[]): {
  totalMarks: number;
  maxMarks: number;
  averageOutOf10: number;
  passedQuestions: number;
  guardrailFlags: number;
  band: 'Distinction' | 'Passed' | 'Needs Coaching';
} {
  const maxMarks = attempts.length * 10;
  const totalMarks = attempts.reduce((sum, a) => sum + a.grade.markOutOf10, 0);
  const averageOutOf10 =
    attempts.length > 0 ? Number((totalMarks / attempts.length).toFixed(1)) : 0;
  const passedQuestions = attempts.filter((a) => a.grade.markOutOf10 >= 6).length;
  const guardrailFlags = attempts.filter((a) =>
    a.grade.gates.some(
      (g) =>
        (g.key === 'avoids_prohibited_guarantees' || g.key === 'respects_unconfirmed_terms') &&
        !g.passed
    )
  ).length;

  return {
    totalMarks,
    maxMarks,
    averageOutOf10,
    passedQuestions,
    guardrailFlags,
    band: getGradeBand(totalMarks, maxMarks),
  };
}

export function parseCompletedMockTests(raw: string | null): CompletedMockTest[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CompletedMockTest =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.testTitle === 'string' &&
          typeof item.totalMarks === 'number' &&
          typeof item.maxMarks === 'number' &&
          Array.isArray(item.questionMarks)
      )
      .slice(0, 20);
  } catch {
    return [];
  }
}

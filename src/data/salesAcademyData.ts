import type {
  ArticulationUpgrade,
  SalesLegend,
  SkillLesson,
  SkillTrack,
  WarmupCheckItem,
} from '../types/salesAcademy';

export const SKILL_TRACKS: SkillTrack[] = [
  {
    id: 'cold-calling',
    index: '01',
    title: 'Cold Calling & Openers',
    shortTitle: 'Cold Calling',
    summary:
      'Open calls calmly without triggering instant hang-ups, navigate clinic receptionists respectfully, and earn the first 30 seconds.',
    outcome: 'Turn cold dials into relaxed, permission-based clinic conversations.',
  },
  {
    id: 'persuasion',
    index: '02',
    title: 'Persuasion & Buyer Psychology',
    shortTitle: 'Persuasion',
    summary:
      'Apply ethical behavioral principles—reciprocity, contrast framing, and loss awareness—without fake scarcity or pushy pressure.',
    outcome: 'Help clinic owners reach confident, self-motivated buying decisions.',
  },
  {
    id: 'articulation',
    index: '03',
    title: 'Articulation, Voice & Tonality',
    shortTitle: 'Articulation',
    summary:
      'Speak with executive clarity using answer-first structure, downward vocal inflection, deliberate pauses, and zero apologetic filler words.',
    outcome: 'Sound like a credible specialist peer to busy dental doctors.',
  },
  {
    id: 'discovery',
    index: '04',
    title: 'Discovery & Diagnostic Listening',
    shortTitle: 'Discovery',
    summary:
      'Diagnose the clinic’s patient journey before pitching, maintain a 70/30 listen-to-talk balance, and uncover hidden decision blockers.',
    outcome: 'Tie every website deliverable to a gap the doctor already cares about.',
  },
  {
    id: 'objection-craft',
    index: '05',
    title: 'Objection Mechanics',
    shortTitle: 'Objection Craft',
    summary:
      'Use structured cushioning, clarification, and isolation loops to stay composed when prospects challenge price, risk, or timing.',
    outcome: 'Resolve doubts cleanly without sounding defensive or scripted.',
  },
  {
    id: 'closing-followup',
    index: '06',
    title: 'Ethical Closing & Follow-Up',
    shortTitle: 'Closing',
    summary:
      'Transition naturally from answered questions to written proposals and run respectful follow-up sequences that actually get replies.',
    outcome: 'Earn clear yes/no decisions and eliminate endless ghosting.',
  },
];

export const SKILL_LESSONS: SkillLesson[] = [
  {
    id: 'cc-permission-opener',
    trackId: 'cold-calling',
    code: 'CC-01',
    title: 'The Pattern-Interrupt & Permission-Based Opener',
    readMinutes: 4,
    level: 'Foundation',
    summary:
      'Why standard "How are you today?" cold call scripts trigger instant guard-up reflexes—and how a calm permission opener lowers resistance in 8 seconds.',
    coreConcept:
      'Busy clinic owners decide within 7 seconds whether you sound like a spam caller or a prepared professional. Asking politely for 30 seconds while naming the exact reason for your call signals respect for their chair-time and triggers fairness.',
    stepByStep: [
      'State your full name and Dental Monkey in a calm, unhurried tone (never overly cheerful).',
      'Acknowledge the interruption honestly ("I know I caught you in the middle of clinic hours").',
      'Ask for a crisp 30-second window ("May I take 30 seconds to share why I called, and you can tell me if it is relevant?").',
      'Immediately state one specific observation about their clinic’s online presence before mentioning the offer.',
    ],
    dentalMonkeyExample: {
      situation: 'Calling Dr. Meera at a 2-chair dental clinic with a Google Business Profile but no website.',
      script:
        '“Hello Dr. Meera, this is Arjun from Dental Monkey. I know I am calling during clinic hours—may I take 30 seconds to tell you why I reached out, and you can tell me if it is worth a longer chat? I noticed your clinic has strong Google reviews, but the website button on your profile is blank, so patients searching your clinic name cannot see your treatments or doctor profile before calling.”',
    },
    commonMistake:
      'Launching straight into "We are offering a ₹54,551 website for ₹10,000!" before the doctor even knows why you called or agrees to listen.',
    practiceDrill:
      'Record yourself delivering the 30-second permission opener 3 times. Check that your pace stays calm and your voice drops slightly at the end of your name.',
    relatedQuestionNumbers: [11, 12, 46],
  },
  {
    id: 'cc-gatekeeper-ally',
    trackId: 'cold-calling',
    code: 'CC-02',
    title: 'Working With Clinic Receptionists Respectfully',
    readMinutes: 3,
    level: 'Foundation',
    summary:
      'How to treat the clinic front desk as a respected partner rather than an obstacle to trick, so your message actually reaches the doctor.',
    coreConcept:
      'Dental receptionists protect the doctor’s chair schedule all day. Trying to bluff or hide your purpose immediately gets you screened out. Warmth, brevity, and asking for the doctor’s best non-patient window earns real cooperation.',
    stepByStep: [
      'Greet the receptionist warmly and ask for their name so the conversation feels human.',
      'Be transparent and brief ("I help dental clinics set up their clinic website and noticed your Google listing has no website link yet").',
      'Never ask "Is the doctor free right now?" during peak OP hours—ask when the doctor typically reviews admin calls or WhatsApp messages.',
      'Confirm the best callback time and thank them by name before hanging up.',
    ],
    dentalMonkeyExample: {
      situation: 'Receptionist answers while the doctor is in a root canal procedure.',
      script:
        '“Hi, thanks for picking up—may I know who I am speaking with? Hi Priya, I am Arjun from Dental Monkey. I noticed your clinic’s Google listing does not have a website link yet, and I wanted to share a 2-minute live dental sample for Dr. Karthik to glance at. Between patient slots, when is usually the least disruptive time to call back—late afternoon or before evening OP?”',
    },
    commonMistake:
      'Pressuring the receptionist to transfer mid-treatment or saying "It is personal" to sneak past—this destroys trust the moment the doctor hears it.',
    practiceDrill:
      'Write a 2-sentence receptionist callback note you can use on your next 10 calls that asks for a specific non-OP window.',
    relatedQuestionNumbers: [22, 46, 49],
  },
  {
    id: 'cc-first-20-seconds',
    trackId: 'cold-calling',
    code: 'CC-03',
    title: 'Managing Call Reluctance & The First 20 Seconds',
    readMinutes: 3,
    level: 'Intermediate',
    summary:
      'A practical pre-call structure to eliminate hesitation, handle abrupt "I’m busy" reflexes cleanly, and keep dialing momentum high.',
    coreConcept:
      'Most cold calls fail not because the offer is bad, but because the rep sounds apologetic or speeds up under pressure. A "brush-off" in the first 15 seconds is usually an automatic reflex, not a thought-out rejection.',
    stepByStep: [
      'Prepare a batch of 15 clinics with one real observation per clinic (missing website link, slow page, or outdated phone number) before picking up the phone.',
      'When you hear "I’m busy right now", agree immediately instead of pushing: "Of course—should I call you at 4:30 PM today or send a 60-second demo link first?"',
      'Stand up or sit upright while dialing—physical posture measurably steadies your voice.',
      'Log the exact objection or callback slot in 10 seconds and move immediately to the next dial.',
    ],
    dentalMonkeyExample: {
      situation: 'Doctor answers curtly: "I am with a patient, call later."',
      script:
        '“Understood completely, Doctor—I will not hold you up. Would 4:30 PM today or tomorrow morning around 10:30 AM be better for a quick 2-minute call?”',
    },
    commonMistake:
      'Saying "Just one quick minute, Doctor, it’s a special discount!" while they are standing next to a dental chair.',
    practiceDrill:
      'Pair up with a teammate and run 5 rapid-fire "I’m busy / send it on WhatsApp" openers, practicing a calm 1-sentence time-slot redirect.',
    relatedQuestionNumbers: [46, 48, 49],
  },
  {
    id: 'ps-ethical-reciprocity',
    trackId: 'persuasion',
    code: 'PS-01',
    title: 'Value-First Reciprocity Without Fake Urgency',
    readMinutes: 4,
    level: 'Foundation',
    summary:
      'Give genuine clarity upfront—like a live demo walkthrough or written inclusion sheet—so prospects naturally reciprocate with honest attention.',
    coreConcept:
      'Real persuasion is built on helpfulness, not manipulation. When you give a doctor useful insight about how patients search their clinic online and walk through every inclusion and exclusion honestly, they stop feeling "sold to" and start collaborating.',
    stepByStep: [
      'Lead with a tangible, no-strings asset: a working dental demo site or a 60-second review of their Google Business Profile.',
      'State exclusions and items requiring written confirmation voluntarily before the doctor has to interrogate you.',
      'Avoid invented countdowns or fake "only 2 slots left today" lines—let transparent scope create confidence.',
      'Follow your helpful demonstration with a single calm diagnostic question.',
    ],
    dentalMonkeyExample: {
      situation: 'Doctor asks why a new agency should be trusted with their clinic website.',
      script:
        '“Before asking you for any commitment, let me send you our working dental demo and our 1-page list showing both what is inside the ₹10,000 scope and what is outside it—including the items we confirm in writing like GST and Year 2 renewals. Once you see the real structure, you can decide comfortably.”',
    },
    commonMistake:
      'Inventing fake urgency ("This ₹10,000 price expires at 6 PM tonight") which breaks Dental Monkey guardrails and makes doctors distrust you.',
    practiceDrill:
      'Practice summarizing the 5-page scope plus 2 explicit exclusions in under 25 seconds without sounding apologetic.',
    relatedQuestionNumbers: [1, 21, 22],
  },
  {
    id: 'ps-cost-of-inaction',
    trackId: 'persuasion',
    code: 'PS-02',
    title: 'Framing the Quiet Cost of Inaction',
    readMinutes: 4,
    level: 'Intermediate',
    summary:
      'Humans weigh preventing silent losses more heavily than chasing abstract gains. Show how referred patients verify a clinic online before dialing.',
    coreConcept:
      'Doctors rarely wake up wishing to buy "WordPress + Elementor". They care about losing high-trust treatments (implants, aligners, crowns) when a referred patient searches the clinic name at 9 PM and finds no clear treatment details or doctor credentials.',
    stepByStep: [
      'Never promise guaranteed new patients or #1 Google rankings.',
      'Instead, ask what happens today after a happy patient recommends the clinic to a friend or colleague.',
      'Walk through that everyday lookup moment: Google search -> doctor profile -> treatment clarity -> WhatsApp/call button.',
      'Let the doctor calculate in their own head how few inquiries it takes for a ₹10,000 clinic website to feel worthwhile.',
    ],
    dentalMonkeyExample: {
      situation: 'Doctor says "Most of my patients come by word of mouth, why do I need a website?"',
      script:
        '“Referrals are always the strongest source of patients—and a website actually protects those referrals. When someone hears your name from a friend, the first thing many families do at night is Google your clinic to check your qualifications, treatments, and timings. Without a website, they only see a brief map pin and sometimes end up clicking a nearby clinic that explains the procedure clearly.”',
    },
    commonMistake:
      'Saying "This website will double your patients in 30 days!"—which is both unrealistic and strictly prohibited.',
    practiceDrill:
      'Explain the "word-of-mouth verification moment" in 3 plain sentences without making a single numerical ROI promise.',
    relatedQuestionNumbers: [11, 12, 13, 19],
  },
  {
    id: 'ps-fair-comparison',
    trackId: 'persuasion',
    code: 'PS-03',
    title: 'Contrast Framing & Fair Side-by-Side Comparison',
    readMinutes: 4,
    level: 'Advanced',
    summary:
      'How to handle ₹5,000 freelancer quotes by comparing deliverables objectively line-by-line instead of bad-mouthing competitors.',
    coreConcept:
      'Attacking a cheaper freelancer makes you sound insecure. Listing the exact operational pieces side-by-side—copywriting, clinic domain ownership, business email, speed tuning, 3 blogs, and Year 1 minor-update support—lets the doctor spot the hidden gaps themselves.',
    stepByStep: [
      'Validate the cheaper option calmly ("A ₹5,000 build can be fair if you only need a basic template and plan to write the text and handle hosting yourself").',
      'Ask 2 neutral comparison questions: "Does that quote include dental copywriting, domain in your name, SSL, clinic email, and first-year minor updates?"',
      'Show Dental Monkey’s 4-pillar itemised deliverables transparently.',
      'Invite the doctor to choose whichever scope fits their clinic’s actual needs.',
    ],
    dentalMonkeyExample: {
      situation: 'Prospect says "My nephew’s friend will make a WordPress site for ₹5,000."',
      script:
        '“That can actually make sense if you just want a simple starter page and are happy to manage hosting, content writing, and updates yourself. To compare fairly, it helps to check five items side-by-side: who writes the dental copy, whether the domain is registered in your clinic’s name, if business email and speed setup are included, and who handles edits during Year 1.”',
    },
    commonMistake:
      'Trash-talking freelancers ("Cheap freelancers always use pirated plugins and run away!")—stick to objective checklists instead.',
    practiceDrill:
      'List 5 neutral side-by-side comparison questions a doctor can use to evaluate any two website proposals.',
    relatedQuestionNumbers: [1, 5, 50],
  },
  {
    id: 'ar-answer-first',
    trackId: 'articulation',
    code: 'AR-01',
    title: 'Answer-First Articulation (The BLUF Method)',
    readMinutes: 3,
    level: 'Foundation',
    summary:
      'Structure every spoken reply with Bottom-Line Up Front: direct answer in sentence 1, concise reasoning in sentences 2–3, next question in sentence 4.',
    coreConcept:
      'Salespeople lose authority when they talk in circles before answering a yes/no or factual question. Doctors are trained to respect concise clinical clarity—answer the question directly in your very first sentence, then add brief context.',
    stepByStep: [
      'Sentence 1 (Direct Answer): Answer the exact question plainly ("Yes, the domain is registered in your clinic’s name" or "We confirm the final GST invoice treatment in writing before you pay").',
      'Sentence 2–3 (Proof / Mechanism): Explain how it works in concrete terms without buzzwords.',
      'Sentence 4 (Forward Question): Ask one focused question to keep the conversation moving.',
      'Stop talking and let the prospect respond.',
    ],
    dentalMonkeyExample: {
      situation: 'Doctor asks "Is ₹10,000 inclusive of GST or extra?"',
      script:
        '“I do not want to guess on tax treatment—the campaign price is ₹10,000, and our finance team confirms the exact GST invoice applicability in writing on the proposal before you pay anything. Would you like me to share the itemised proposal with GST clarified for your clinic entity?”',
    },
    commonMistake:
      'Dodging a direct pricing or scope question by giving a 60-second speech about website value first.',
    practiceDrill:
      'Pick 3 random objections in Roleplay Studio and force yourself to deliver the direct factual answer within the first 12 words.',
    relatedQuestionNumbers: [3, 7, 40],
  },
  {
    id: 'ar-voice-pauses',
    trackId: 'articulation',
    code: 'AR-02',
    title: 'Vocal Tonality, Downward Inflection & The 2-Second Pause',
    readMinutes: 4,
    level: 'Intermediate',
    summary:
      'Control pace, pitch, and silence so your voice projects calm expertise rather than nervous eagerness.',
    coreConcept:
      'The exact same sentence sounds completely different depending on vocal inflection. Ending a price statement with an upward pitch ("It is ₹10,000?") subconsciously signals doubt; ending with a downward inflection ("It is ₹10,000.") followed by a 2-second pause projects quiet certainty.',
    stepByStep: [
      'Slow your speaking speed by ~15% on key numbers (₹10,000, 5 core pages, 14-day launch).',
      'Use downward inflection on statements of fact and price—save upward inflection strictly for curious questions.',
      'After asking a closing or discovery question, hold a silent 2-second pause without rushing to fill the air.',
      'Drop your pitch slightly ("calm advisor voice") whenever a prospect sounds skeptical or hurried.',
    ],
    dentalMonkeyExample: {
      situation: 'Stating the ₹10,000 campaign price and handing the floor back to the doctor.',
      script:
        '“The complete five-page foundation package is ₹10,000, delivered over a structured 14-day sequence with full admin handover. [2-second calm pause] Looking at what your clinic needs right now, does that scope cover your core treatments?”',
    },
    commonMistake:
      'Rushing right past the price and immediately offering justifications ("It’s ₹10,000, which is actually super cheap because normally it’s ₹54,551 and...") before the prospect even reacts.',
    practiceDrill:
      'Say the sentence "The complete five-page website package is ₹10,000" out loud with a firm downward inflection on "ten thousand", then count "one-thousand-one, one-thousand-two" silently.',
    relatedQuestionNumbers: [1, 10, 45],
  },
  {
    id: 'ar-eliminate-fillers',
    trackId: 'articulation',
    code: 'AR-03',
    title: 'Eliminating Weak Fillers & Apologetic Phrasing',
    readMinutes: 3,
    level: 'Foundation',
    summary:
      'Replace trust-eroding words like "honestly", "just", "actually", and "sorry to bother you" with crisp, peer-level language.',
    coreConcept:
      'Words like "honestly" unintentionally imply you might not be honest the rest of the time; "I just wanted to..." shrinks your stature. Clean, plain English builds immediate peer-to-peer respect with clinic owners.',
    stepByStep: [
      'Audit your calls for the Big Five weakeners: "just", "honestly", "basically", "actually", and "sorry to disturb".',
      'Replace "Sorry to bother you" with "Thank you for taking a moment—is now a workable 2-minute window?"',
      'Replace "To be completely honest..." with direct factual phrasing ("Here is exactly how Year 2 works...").',
      'Use the Articulation Lab tab in this academy to drill 12 real sentence upgrades.',
    ],
    dentalMonkeyExample: {
      situation: 'Following up after sending a demo link on WhatsApp.',
      script:
        'Instead of: “Sorry to disturb you again Doctor, I just wanted to honestly check if you got a chance to see my message?”\nUse: “Hi Dr. Nair, following up on the dental website demo I shared on Tuesday. Which part of the 5-page layout stood out for your clinic, or was something missing for your treatments?”',
    },
    commonMistake:
      'Over-apologizing on follow-ups, which signals that your call has low value and trains prospects to ignore you.',
    practiceDrill:
      'Open the Articulation Lab tab, enable Practice Mode, and speak 5 upgraded phrases out loud without using "just" or "honestly".',
    relatedQuestionNumbers: [2, 22, 49],
  },
  {
    id: 'di-70-30-listening',
    trackId: 'discovery',
    code: 'DI-01',
    title: 'The 70/30 Rule & Diagnostic Patient-Journey Questions',
    readMinutes: 4,
    level: 'Foundation',
    summary:
      'Diagnose how patients currently find, verify, and book the clinic before describing a single website feature.',
    coreConcept:
      'Doctors diagnose before prescribing—and they immediately respect salespeople who do the same. Spend the first half of any discovery call understanding their current patient mix, top treatments, and inquiry friction.',
    stepByStep: [
      'Ask 3 focused diagnostic questions before presenting the package: patient sources, priority treatments, and how inquiries currently arrive.',
      'Paraphrase what you heard in one clean sentence ("So most patients come through referrals and Google Maps, and reception handles bookings manually on WhatsApp").',
      'Connect only the 2–3 website deliverables that solve what the doctor just described.',
      'Aim to let the doctor speak 60–70% of the discovery portion.',
    ],
    dentalMonkeyExample: {
      situation: 'Opening a scheduled 10-minute discovery call with a clinic owner.',
      script:
        '“Before I walk through our ₹10,000 package, may I ask two quick questions so I only highlight what fits your clinic? First, how do most new patients hear about you today—referrals, walk-ins, or Google Maps? Second, which two or three treatments do you most want patients to understand clearly before they visit?”',
    },
    commonMistake:
      'Reciting all 14 package features mechanically before learning whether the clinic is a single-chair general practice or a multi-specialty implant center.',
    practiceDrill:
      'Memorize 3 open-ended discovery questions that start with "How" or "Which" and cannot be answered with a flat Yes/No.',
    relatedQuestionNumbers: [12, 18, 29],
  },
  {
    id: 'di-surface-vs-root',
    trackId: 'discovery',
    code: 'DI-02',
    title: 'Separating Surface Objections From Root Concerns',
    readMinutes: 4,
    level: 'Advanced',
    summary:
      'Decode what a prospect is really protecting—control, clinical reputation, time, or budget risk—before responding.',
    coreConcept:
      'When a doctor says "Send it on WhatsApp" or "Let me think about it after renovation", the surface words are rarely the real reason. Gentle curiosity reveals whether the true concern is domain ownership, doctor time, partner approval, or hidden renewals.',
    stepByStep: [
      'Notice the emotional category underneath the question: Price Risk, Trust, Time, Control/Ownership, or Clinical Reputation.',
      'Ask one calm clarifying question before answering ("When you mention waiting until next month, is that mainly about clinic photos not being ready, or something about the scope?").',
      'Address the root concern with a concrete mechanism (e.g., 2–3 hours total doctor input, clinic-owned domain, preview approval).',
      'Confirm the concern is resolved before moving forward.',
    ],
    dentalMonkeyExample: {
      situation: 'Doctor says "Let me think about it and get back to you."',
      script:
        '“Of course—you should take the time you need. So I can leave you with the right facts rather than guessing, is the main question right now around the Year 2 renewal costs, the time needed from your side during the 14 days, or aligning with your clinic partner?”',
    },
    commonMistake:
      'Accepting "I’ll think about it" at face value and ending the call without knowing what is actually unresolved.',
    practiceDrill:
      'Pick 5 objections from the playbook and read their "What the customer is really asking" callout aloud to train your diagnostic instinct.',
    relatedQuestionNumbers: [21, 46, 48, 49],
  },
  {
    id: 'ob-laer-loop',
    trackId: 'objection-craft',
    code: 'OB-01',
    title: 'The Cushion–Clarify–Answer–Confirm Loop (LAER)',
    readMinutes: 4,
    level: 'Foundation',
    summary:
      'A four-step discipline that keeps you calm under skepticism so you never interrupt, argue, or panic when pushed back.',
    coreConcept:
      'An objection is not rejection—it is a request for risk reduction. The LAER loop (Listen, Acknowledge, Explore, Respond) prevents the natural human urge to argue back.',
    stepByStep: [
      'Listen completely without interrupting, even if you already know the answer halfway through.',
      'Acknowledge/Cushion calmly ("That is a very fair question to ask before paying anyone").',
      'Explore briefly if ambiguous ("Are you mostly concerned about losing access to your domain, or about ongoing plugin renewals?").',
      'Respond with the direct factual answer + one confirming next question.',
    ],
    dentalMonkeyExample: {
      situation: 'Doctor challenges: "Are you using pirated versions of Elementor Pro and Rank Math Pro?"',
      script:
        '“That is a smart question—nobody wants cracked plugins breaking a clinic site. The package states that Dental Monkey provides these tools through its bulk agency licences, not pirated copies. Because licence terms matter for Year 2, we also put the exact agency-licence and renewal terms in writing before you sign. Would seeing that written breakdown give you clarity?”',
    },
    commonMistake:
      'Getting offended by tough questions ("No sir, we are a genuine company!")—defensiveness immediately increases suspicion.',
    practiceDrill:
      'Use the Roleplay Studio’s Random Question mode and consciously include a 1-line calm acknowledgement before every direct answer.',
    relatedQuestionNumbers: [5, 6, 21],
  },
  {
    id: 'ob-isolate-blocker',
    trackId: 'objection-craft',
    code: 'OB-02',
    title: 'Isolating the Final Blocker Cleanly',
    readMinutes: 3,
    level: 'Intermediate',
    summary:
      'Prevent whack-a-mole objections by checking whether one single item is the true decision gate before investing time solving it.',
    coreConcept:
      'Sometimes reps answer 6 objections in a row and still do not close because the real blocker was never surfaced. Isolating checks politely whether solving this point makes the clinic ready to proceed.',
    stepByStep: [
      'After answering the stated objection clearly, pause to confirm it landed.',
      'Ask a gentle isolation question: "Assuming our written proposal confirms that clearly, is there anything else about scope, ownership, or timing that gives you pause?"',
      'If they reveal a second concern (e.g., partner approval), address that real gate directly.',
      'If nothing else remains, transition smoothly to the Simple Close.',
    ],
    dentalMonkeyExample: {
      situation: 'After clarifying Year 2 renewal confirmation and full admin login handover.',
      script:
        '“Assuming we include the written Year 2 renewal schedule and full admin handover checklist directly in the proposal, is there anything else about the five pages, timeline, or ownership that would stop your clinic from getting started this week?”',
    },
    commonMistake:
      'Using aggressive old-school isolation ("If I fix this right now, will you pay today?")—keep it collaborative and respectful.',
    practiceDrill:
      'Practice combining the isolation question with Dental Monkey’s Simple Close script in one natural flow.',
    relatedQuestionNumbers: [4, 41, 49],
  },
  {
    id: 'cl-collaborative-close',
    trackId: 'closing-followup',
    code: 'CL-01',
    title: 'Collaborative Closing & Respectful 3-Touch Follow-Up',
    readMinutes: 4,
    level: 'Intermediate',
    summary:
      'Close without pressure by summarizing agreed scope, naming written confirmations openly, and running a disciplined follow-up cadence.',
    coreConcept:
      'Closing is not a magic trick at the end of a call—it is the natural summary of a clear conversation. And when a clinic needs a partner review, structured value-based follow-ups outperform "Just checking in" messages by miles.',
    stepByStep: [
      'Summarize the agreed deliverables concisely (5 pages, 3 blogs, domain/hosting/email, Year 1 minor-update support, 14-day sequence).',
      'Explicitly mention the points being confirmed in writing (GST treatment, Year 2 renewal figures, payment milestones).',
      'Ask for a clear decision or concrete next step with a specific day and time.',
      'If following up later, use a 3-touch cadence: Day 1 (1-page written summary + demo link), Day 3 (answer 1 specific concern they raised), Day 7 (polite close-the-loop check-in).',
    ],
    dentalMonkeyExample: {
      situation: 'Day-3 follow-up to a clinic partner who needed to review the proposal with their co-founder.',
      script:
        '“Hi Dr. Vivek, as promised I am sharing the 1-page summary of the 5 pages, 14-day schedule, and clinic-owned domain handover so Dr. Ananya can review it in 2 minutes. Would Thursday at 4:00 PM work for a quick 5-minute call to answer any questions she has?”',
    },
    commonMistake:
      'Sending five WhatsApp messages saying "Sir any update?"—which adds zero clarity and feels like chasing.',
    practiceDrill:
      'Draft your own 3-touch WhatsApp + call follow-up templates tailored to a doctor who asked to check with their business partner.',
    relatedQuestionNumbers: [10, 45, 49],
  },
  {
    id: 'cl-partner-alignment',
    trackId: 'closing-followup',
    code: 'CL-02',
    title: 'Handling Co-Founders, Partners & "Call Me Next Month"',
    readMinutes: 3,
    level: 'Advanced',
    summary:
      'Arm your champion doctor with a clear 2-minute summary so multi-partner dental clinics decide cleanly without losing momentum.',
    coreConcept:
      'Many clinics are co-owned by spouses or two specialist doctors. If you leave your contact to explain the ₹10,000 package from memory, half the scope gets lost. Make it effortless for them to share a structured 1-page breakdown.',
    stepByStep: [
      'Validate the partner review genuinely ("Of course—two partners should always align before starting").',
      'Ask what specific question the partner is most likely to ask first (cost/renewals, doctor time, or ownership).',
      'Send a concise 1-page written summary highlighting scope, clinic-owned domain, 14-day milestones, and the exact written confirmations.',
      'Offer a brief 5-minute joint call with both partners rather than leaving the follow-up open-ended.',
    ],
    dentalMonkeyExample: {
      situation: 'Doctor says "I need to check with my spouse who runs clinic finances before confirming."',
      script:
        '“That makes complete sense—especially for finance and renewal terms. What is the first question she will probably ask about this package? Let me include that exact answer on a clean 1-page summary today, and we can keep a quick 5-minute slot on Thursday afternoon in case she wants to ask anything directly.”',
    },
    commonMistake:
      'Trying to bypass the partner ("Why not lock the slot today before asking?")—that creates resentment and cancellations.',
    practiceDrill:
      'Practice asking "What is the first question your partner will likely ask?" in a warm, collaborative tone.',
    relatedQuestionNumbers: [4, 48, 49],
  },
];

export const SALES_LEGENDS: SalesLegend[] = [
  {
    id: 'chris-voss',
    name: 'Chris Voss',
    methodology: 'Tactical Empathy & Never Split the Difference',
    focusArea: 'Negotiation',
    tagline: 'De-escalate skepticism by naming the prospect’s unspoken concern before pitching.',
    era: 'Former FBI Lead Hostage Negotiator · Modern B2B Negotiation',
    corePhilosophy:
      'People want to feel understood before they evaluate logic. When you mirror their key words, calmly label their hesitation, and ask calibrated "How" or "What" questions, defensiveness melts and buyers collaborate with you.',
    signatureTechniques: [
      {
        name: 'Mirroring',
        explanation:
          'Calmly repeat the last 1–3 critical words the prospect used with an inquisitive tone to invite them to elaborate without feeling interrogated.',
      },
      {
        name: 'Labeling ("It sounds like...")',
        explanation:
          'Name the underlying concern neutrally ("It sounds like you have been burned by agencies hiding renewal fees before") to build instant rapport.',
      },
      {
        name: 'Accusation Audit',
        explanation:
          'Voice the prospect’s toughest doubt upfront ("You are probably wondering what the catch is with a ₹10,000 offer from a new agency") to disarm skepticism early.',
      },
      {
        name: 'Calibrated "How / What" Questions',
        explanation:
          'Replace pushy "Why" questions with open problem-solving questions like "What would you need to see in writing to feel comfortable about Year 2?"',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Doctor says skeptically: "A ₹54,551 website for ₹10,000? Sounds like there is a hidden catch."',
      dialogue:
        '“It sounds like you have seen agency offers before where the upfront price looks low and the real bill shows up later. You are completely right to question that. The ₹10,000 is our 100x Foundation Campaign price for a defined 5-page scope, and we put every inclusion, exclusion, GST detail, and Year 2 renewal figure in writing upfront. What would you want to verify first on that written sheet?”',
    },
    ethicalBoundary:
      'Use Tactical Empathy to genuinely understand the clinic’s risk concerns—never to manipulate a doctor into buying a package that does not fit their clinic.',
    relatedQuestionNumbers: [1, 2, 4, 21],
  },
  {
    id: 'neil-rackham',
    name: 'Neil Rackham',
    methodology: 'SPIN Selling',
    focusArea: 'Discovery',
    tagline: 'Ask sequenced Situation, Problem, Implication, and Need-Payoff questions so buyers articulate value themselves.',
    era: '35,000+ Sales Call Research Study · Consultative B2B Standard',
    corePhilosophy:
      'In higher-trust sales, telling creates resistance while asking creates ownership. Research across tens of thousands of real calls proved top performers spend far more time helping buyers connect small operational problems to meaningful consequences.',
    signatureTechniques: [
      {
        name: 'Situation Questions (Keep Brief)',
        explanation:
          'Gather quick factual baseline context ("Do you currently send patients to your Google Business Profile or an existing website?"). Do not bore the doctor with 10 basic questions.',
      },
      {
        name: 'Problem Questions',
        explanation:
          'Surface friction points ("When referred patients search your clinic name online, how do they currently see your treatments and doctor credentials?").',
      },
      {
        name: 'Implication Questions',
        explanation:
          'Help the doctor reflect on the ripple effect ("When patients cannot see whether you do implants or evening slots clearly, how often do reception staff answer the same basic questions repeatedly?").',
      },
      {
        name: 'Need-Payoff Questions',
        explanation:
          'Let the doctor describe the value ("If a clean 5-page site answered those common questions and connected straight to WhatsApp, how would that help your front desk?").',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Doctor relies on Google Maps and word of mouth and wonders if a website matters.',
      dialogue:
        '“When a patient recommends your clinic to a friend today, how do they check your doctor profile and full treatment list before calling? [Problem] And when that detail isn’t easy to find at 9 PM, how often do they end up calling another clinic that explains the procedure clearly? [Implication] Would having a dedicated 5-page clinic site linked right to your Google profile make those inquiries smoother for your staff? [Need-Payoff]”',
    },
    ethicalBoundary:
      'Never exaggerate implications with made-up statistics or promise that a website alone guarantees higher search rankings or fixed patient counts.',
    relatedQuestionNumbers: [11, 12, 13, 18],
  },
  {
    id: 'david-sandler',
    name: 'David Sandler',
    methodology: 'The Sandler Selling System',
    focusArea: 'Discovery',
    tagline: 'Maintain Equal Business Stature—act as a calm peer advisor, set up-front contracts, and take pressure off the table.',
    era: 'Sandler Submarine · Peer-to-Peer Consultative Selling',
    corePhilosophy:
      'Traditional buyers expect salespeople to chase and beg. Sandler flips that dynamic: both you and the clinic owner are peers evaluating whether there is a real fit. Saying "It is totally fine if this is not a fit" dramatically increases honesty and respect.',
    signatureTechniques: [
      {
        name: 'Up-Front Contract (UFC)',
        explanation:
          'Agree at the start of the call on time, agenda, and outcome: "We have 10 minutes—I’ll ask a few questions, show you the 5-page scope, and at the end you can tell me comfortably yes or no."',
      },
      {
        name: 'Equal Business Stature',
        explanation:
          'Speak doctor-to-specialist, not vendor-to-boss. Respect their time while respecting your own—never grovel for attention.',
      },
      {
        name: 'Pain Funnel',
        explanation:
          'Move gently from surface comment to concrete clinic impact ("Can you give me an example?" -> "How long has that been happening?" -> "What have you tried so far?").',
      },
      {
        name: 'No-Pressure Exit Permission',
        explanation:
          'Give the prospect safe permission to say no ("If a simpler starter page or waiting until renovation ends makes more sense, tell me honestly—no hard feelings").',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Starting a 10-minute discovery call with a guarded clinic founder.',
      dialogue:
        '“Dr. Suresh, thanks for making 10 minutes. Here is what I suggest: let me ask 3 quick questions about your clinic’s online presence, walk you through what our ₹10,000 package includes and excludes, and at the end you can tell me directly whether it makes sense to see a written proposal or pass for now. Does that agenda work for you?”',
    },
    ethicalBoundary:
      'Equal Business Stature means calm professionalism—never arrogance or rudeness toward busy clinicians or their reception team.',
    relatedQuestionNumbers: [21, 46, 48, 50],
  },
  {
    id: 'robert-cialdini',
    name: 'Robert Cialdini',
    methodology: 'The Psychology of Ethical Persuasion',
    focusArea: 'Persuasion',
    tagline: 'Build trust through six evidence-backed principles—especially Reciprocity, Authority, and Commitment/Consistency.',
    era: 'Behavioral Psychology · Influence & Pre-Suasion',
    corePhilosophy:
      'Decision-makers rely on mental trust shortcuts when busy. Demonstrating domain competence (Authority), giving useful value first (Reciprocity), and honoring small transparent commitments (Consistency) earns trust naturally.',
    signatureTechniques: [
      {
        name: 'Reciprocity',
        explanation:
          'Provide a clear live dental demo and honest checklist first before asking for a buying decision.',
      },
      {
        name: 'Earned Authority',
        explanation:
          'Show genuine dental-domain understanding—patient consent for clinic photos, ethical dental advertising rules, and doctor copy review—rather than generic web jargon.',
      },
      {
        name: 'Commitment & Consistency',
        explanation:
          'Confirm small agreements along the way ("Does this 5-page structure match your core treatments?") so the final decision feels consistent and natural.',
      },
      {
        name: 'Honest Social Proof (Zero Fabrication)',
        explanation:
          'When you are in the 100x Foundation Campaign, do not fake testimonials—use real live demos, clear process milestones, and transparent written handover terms as your proof.',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Explaining dental copywriting and clinical reputation protection.',
      dialogue:
        '“Because dental communication has strict ethical standards, we never publish clinical claims or patient photos without your direct sign-off. You review and approve every word during the 14-day build, and you only move to launch once the clinic content reflects your exact clinical standards.”',
    },
    ethicalBoundary:
      'Strictly skip artificial "Scarcity" tactics. Never claim "only 2 foundation slots left" unless officially confirmed in writing by management.',
    relatedQuestionNumbers: [22, 24, 25, 32],
  },
  {
    id: 'challenger-sale',
    name: 'Matthew Dixon & Brent Adamson',
    methodology: 'The Challenger Sale',
    focusArea: 'Persuasion',
    tagline: 'Teach something genuinely insightful, Tailor it to the clinic’s reality, and Take Control of a clear process.',
    era: 'CEB / Gartner B2B Sales Study · Insight-Led Selling',
    corePhilosophy:
      'Top B2B reps don’t just flatter prospects—they earn respect by bringing a useful outside perspective that reframes how the buyer thinks about their business.',
    signatureTechniques: [
      {
        name: 'Teach (Commercial Insight)',
        explanation:
          'Reframe the clinic’s view: a website is not just for strangers searching Google—it is the trust checkpoint where referred patients verify the doctor before booking.',
      },
      {
        name: 'Tailor',
        explanation:
          'Adapt your message to the clinic’s exact context—a Tier-2 family clinic cares about trust and WhatsApp ease; a metro implant clinic cares about specialist credibility and structured treatment pages.',
      },
      {
        name: 'Take Control (Constructively)',
        explanation:
          'Guide the buyer cleanly through next steps, scope boundaries, and timelines instead of letting the deal drift into vague "call me next month" limbo.',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Clinic owner in a Tier-2 town says "People here don’t check websites for dentists."',
      dialogue:
        '“Many clinic owners in growing towns expect the same—until they notice how younger families and working professionals verify a clinic before booking root canals or braces. Even when a neighbour recommends you, they search your clinic name on their phone to see photos, timings, and doctor credentials. Having a fast mobile site simply makes that existing word of mouth convert more smoothly.”',
    },
    ethicalBoundary:
      'Challenge assumptions politely with everyday patient behavior—never lecture or talk down to a doctor, and never invent fake local search stats.',
    relatedQuestionNumbers: [12, 14, 15, 20],
  },
  {
    id: 'jeb-blount',
    name: 'Jeb Blount',
    methodology: 'Fanatical Prospecting & Cold Call Mastery',
    focusArea: 'Cold Calling',
    tagline: 'Win outbound calls with a crisp 5-step rhythm, calm ledge statements, and disciplined daily prospecting blocks.',
    era: 'Modern Outbound Sales · High-Consistency Pipeline',
    corePhilosophy:
      'Outbound success is 80% consistency and 20% micro-skill. Interrupting prospects cleanly, using a prepared "ledge" when they push back, and asking directly for a clear micro-commitment keeps your pipeline full.',
    signatureTechniques: [
      {
        name: 'The 5-Step Cold Call Arc',
        explanation:
          '1) Get attention with their name, 2) Identify who you are calmly, 3) Tell them why you called, 4) Bridge with a relevant observation, 5) Ask for a specific next step.',
      },
      {
        name: 'The Ledge Statement',
        explanation:
          'Keep a calm 1-sentence reflex response ready ("I completely understand you are busy—that is actually why I keep this to 2 minutes") so an abrupt brush-off never rattles your tone.',
      },
      {
        name: 'Bridge to Micro-Commitment',
        explanation:
          'On a cold call, do not try to close ₹10,000 in 90 seconds—sell the 10-minute demo walkthrough or written proposal review.',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Prospect interrupts cold call: "We already have Instagram and Practo, not interested."',
      dialogue:
        '“Totally fair—Instagram and Practo are great for discovery. [Ledge] The only reason I called is that on Practo patients also see competing clinics side-by-side, whereas a clinic-owned website gives your Google profile a distraction-free home you fully control. Would you be open to glancing at a 60-second dental sample on WhatsApp, and if it is not useful, we leave it there?”',
    },
    ethicalBoundary:
      'Persistence must always stay courteous. If a clinic clearly declines or asks not to be called again, thank them politely and mark the record respectfully.',
    relatedQuestionNumbers: [14, 15, 22, 46],
  },
  {
    id: 'zig-ziglar',
    name: 'Zig Ziglar',
    methodology: 'Consultative Trust & Value-First Closing',
    focusArea: 'Closing',
    tagline: 'Serve the clinic’s real interest first—transfer genuine conviction through clarity, honesty, and care.',
    era: 'Classic Integrity-First Sales Leadership',
    corePhilosophy:
      'Sales is a transfer of feeling and conviction grounded in genuine value. When you truly understand the deliverables and only recommend the package when it genuinely helps the clinic, closing feels natural and honorable.',
    signatureTechniques: [
      {
        name: 'Transfer of Belief Through Clarity',
        explanation:
          'Know every pillar of the ₹10,000 scope, 14-day timeline, and handover checklist cold so your confidence comes from real preparation, not hype.',
      },
      {
        name: 'Feel–Felt–Found (Modernized)',
        explanation:
          'Validate the doctor’s caution naturally ("It makes complete sense to check ownership upfront; clinic owners want full control of their domain and admin logins—which is why our handover includes both").',
      },
      {
        name: 'The Honest Fit Check',
        explanation:
          'Admit openly when a clinic needs custom software (like a full EHR/billing portal) outside a 5-page WordPress package—honesty earns referrals even when you say no.',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Doctor asks whether the website can replace full clinic management / dental billing software.',
      dialogue:
        '“I want to be straightforward so you do not buy the wrong tool: this ₹10,000 package builds your 5-page patient-facing clinic website with enquiry forms and WhatsApp links—it is not a full dental practice-management or EHR billing system. If you already use clinic software, we simply connect your enquiry flow cleanly alongside it.”',
    },
    ethicalBoundary:
      'Never use "Feel–Felt–Found" to invent fake stories about past Dental Monkey clients. Speak in grounded industry principles and written package facts.',
    relatedQuestionNumbers: [29, 39, 40, 41],
  },
  {
    id: 'straight-line-tonality',
    name: 'Straight Line Tonality (Ethical Adaptation)',
    methodology: 'The Three Tens & Vocal Certainty',
    focusArea: 'Closing',
    tagline: 'Diagnose which of the Three Tens (Product, Company, or Self) is below 8/10—and use calm tonal loops to clarify.',
    era: 'Modern Vocal & Certainty Framework (Ethical B2B Adaptation)',
    corePhilosophy:
      'Every buyer hesitation sits in one of three buckets: certainty in the Product (5-page website scope), certainty in the Company (Dental Monkey’s delivery process), or certainty in You (the salesperson’s clarity and honesty). Looping calmly back to the low bucket resolves stalls cleanly.',
    signatureTechniques: [
      {
        name: 'Diagnose the Three Tens',
        explanation:
          'Before repeating your pitch, ask yourself: Does the doctor doubt the website’s usefulness (Product), our reliability as a new agency (Company), or my clarity (Self)?',
      },
      {
        name: 'Calm Looping',
        explanation:
          'When an objection appears, do not rush to close—acknowledge it, lower certainty friction in the specific bucket (e.g., show the 14-day preview stage for Company trust), then check alignment again.',
      },
      {
        name: 'Reasonable-Man Tonality',
        explanation:
          'Deliver key facts in a steady, matter-of-fact tone ("Does that sound fair enough?")—never loud, rushed, or pushy.',
      },
    ],
    dentalMonkeyApplication: {
      scenario: 'Doctor likes the 5-page scope (Product = 9/10) but worries Dental Monkey is a new agency (Company = 5/10).',
      dialogue:
        '“It sounds like the 5-page scope and clinic-owned domain make sense for you, and the main question is simply how to trust our execution since we are building our first 100 clinics. That is completely fair. Rather than asking for blind trust, we show you a working demo first, break delivery into a 14-day schedule with a staging preview before launch, and put payment milestones in writing. Does that process feel fair enough to look at the proposal?”',
    },
    ethicalBoundary:
      'Adopt ONLY the tonal control and Three-Tens diagnostic framework. Strictly reject aggressive pushing, fake urgency, or promising outcomes you cannot control.',
    relatedQuestionNumbers: [10, 21, 22, 45],
  },
];

export const ARTICULATION_UPGRADES: ArticulationUpgrade[] = [
  {
    id: 'art-1',
    category: 'Cold Opening',
    context: 'First 10 seconds of a cold call to a dental clinic owner',
    weakPhrase: '“Hi Doctor, how are you doing today? Sorry to disturb you, I just wanted to tell you about a huge website discount.”',
    whyItFails:
      'Fake familiarity + "sorry to disturb" + "discount" immediately triggers the telemarketer hang-up reflex.',
    strongPhrase:
      '“Hello Dr. Rao, this is Arjun from Dental Monkey. I know I caught you during clinic hours—may I take 30 seconds to share something I noticed on your Google profile, and you can tell me if it is relevant?”',
    whyItWorks:
      'Respects their time, asks permission calmly, and ties the call to a real observation about their clinic.',
    deliveryTip: 'Speak 15% slower on your name and pause briefly after asking for 30 seconds.',
  },
  {
    id: 'art-2',
    category: 'Cold Opening',
    context: 'Doctor says "Just send details on WhatsApp"',
    weakPhrase: '“Okay sure Doctor, I will send everything right now, please check when free!”',
    whyItFails:
      'Sends a generic brochure into a black hole with zero context or next step.',
    strongPhrase:
      '“Happy to send a 1-page summary and live sample right now. So I send the most useful example, are you mainly focused on general dentistry or specialty treatments like implants and orthodontics?”',
    whyItWorks:
      'Complies politely while earning one micro-detail that personalizes your message and keeps dialogue open.',
    deliveryTip: 'Keep your tone light and helpful—never reluctant.',
  },
  {
    id: 'art-3',
    category: 'Price & Value',
    context: 'Answering "Why is a ₹54,551 website only ₹10,000?"',
    weakPhrase: '“Honestly Doctor, there is no catch at all, we are basically giving a crazy offer right now so you should grab it fast.”',
    whyItFails:
      '"Honestly", "basically", and "grab it fast" sound like a gimmick and violate no-fake-urgency discipline.',
    strongPhrase:
      '“There is no hidden catch in the package price. ₹10,000 is our 100x Foundation Campaign price for a defined five-page clinic site, while ₹54,551 is our itemised valuation of the deliverables and bulk agency tools included. I would rather walk you through every inclusion and exclusion in writing than ask you to trust a headline number.”',
    whyItWorks:
      'Direct, calm, transparent, and puts control in the doctor’s hands.',
    deliveryTip: 'Use downward inflection on "headline number" and pause 2 seconds.',
  },
  {
    id: 'art-4',
    category: 'Price & Value',
    context: 'When asked about GST or Year 2 renewal fees (unconfirmed commercial details)',
    weakPhrase: '“I think it is all included, don’t worry about next year, it will be very nominal.”',
    whyItFails:
      'Guessing commercial terms creates invoice shock later and violates Dental Monkey’s written-confirmation rule.',
    strongPhrase:
      '“I will not guess on exact tax or Year 2 figures. Let me confirm the exact GST invoice treatment and the written Year 2 renewal schedule from our Finance and Tech team so you see every rupee in black and white before deciding.”',
    whyItWorks:
      'Doctors deeply respect honesty over vague reassurance—saying "I will confirm in writing" builds instant trust.',
    deliveryTip: 'Say "I will not guess" firmly and steadily—it signals integrity, not weakness.',
  },
  {
    id: 'art-5',
    category: 'Price & Value',
    context: 'Responding to a ₹5,000 local freelancer quote',
    weakPhrase: '“Sir, ₹5,000 freelancers use pirated software and disappear after taking money, you will regret it.”',
    whyItFails:
      'Trash-talking competitors sounds defensive and unprofessional.',
    strongPhrase:
      '“A ₹5,000 build can be reasonable if you only need a basic template and plan to write the text and manage hosting yourself. To compare like-for-like, it helps to check five items: dental copywriting, domain registered in your clinic’s name, business email, speed setup, and Year 1 minor-update support.”',
    whyItWorks:
      'Fair, objective comparison lets the doctor spot the deliverable gap on their own.',
    deliveryTip: 'Count the five items calmly on a steady cadence.',
  },
  {
    id: 'art-6',
    category: 'Handling Brush-Offs',
    context: 'Doctor says "We already get enough patients from word of mouth"',
    weakPhrase: '“No Doctor, everyone needs a website today or you will lose all your patients to competitors!”',
    whyItFails:
      'Contradicting the doctor triggers defensiveness and uses fear-mongering.',
    strongPhrase:
      '“Word of mouth is the strongest sign of a trusted clinic—and a website actually protects those referrals. Many referred patients still search your clinic name on Google at night to check treatments, timings, and doctor credentials before calling. A clear five-page site ensures they see your clinic at its best in that moment.”',
    whyItWorks:
      'Validates their clinical reputation first and reframes the website as a referral amplifier.',
    deliveryTip: 'Pause briefly after "trusted clinic" so the compliment feels genuine.',
  },
  {
    id: 'art-7',
    category: 'Handling Brush-Offs',
    context: 'Doctor says "Will this rank #1 on Google and bring me 30 new patients a month?"',
    weakPhrase: '“Yes yes, we include Rank Math Pro SEO so you will easily rank at the top and get lots of patients!”',
    whyItFails:
      'Makes an impossible, strictly prohibited guarantee that destroys long-term credibility.',
    strongPhrase:
      '“No honest agency can guarantee a #1 Google ranking or a fixed number of monthly patients—Google controls rankings and local competition varies. What we do guarantee in writing is clean local SEO foundations: proper page structure, fast mobile loading, schema setup, three patient-education blogs, and seamless links to your Google Business Profile.”',
    whyItWorks:
      'Honest refusal to overpromise makes everything else you guarantee far more believable.',
    deliveryTip: 'Deliver "No honest agency can guarantee..." with calm, peer-level conviction.',
  },
  {
    id: 'art-8',
    category: 'Handling Brush-Offs',
    context: 'Doctor says "You are a new agency with zero clients—why should I risk it?"',
    weakPhrase: '“Don’t worry sir, our team has lots of experience and we will definitely do a great job!”',
    whyItFails:
      'Empty verbal reassurance does nothing to reduce the doctor’s perceived delivery risk.',
    strongPhrase:
      '“That is the most important question you can ask us. Because we are building our first 100 clinics, we do not ask for blind trust—you can inspect a live dental demo first, approve copy and staging during the 14-day build, keep the domain in your clinic’s name, and receive full admin credentials at handover.”',
    whyItWorks:
      'Replaces vague promises with four concrete, verifiable risk-reduction mechanisms.',
    deliveryTip: 'Emphasize the four concrete safeguards clearly and unhurriedly.',
  },
  {
    id: 'art-9',
    category: 'Closing & Follow-Up',
    context: 'Transitioning to a decision after answering objections',
    weakPhrase: '“So Doctor, can we close this today? Should I send you the payment link now?”',
    whyItFails:
      'Abrupt payment pressure makes thoughtful buyers pull back and say "Let me think about it."',
    strongPhrase:
      '“Based on what we covered—the five pages, three blogs, clinic-owned domain, Year 1 support, and the points we will confirm in writing—is there anything about scope, ownership, or timing that still prevents your clinic from moving forward?”',
    whyItWorks:
      'Summarizes cleanly and invites either a calm yes or the single remaining blocker.',
    deliveryTip: 'Hold a full 2-second silence after "moving forward?"—do not speak first.',
  },
  {
    id: 'art-10',
    category: 'Closing & Follow-Up',
    context: 'Following up after 3 days of silence on WhatsApp',
    weakPhrase: '“Hi Doctor, any update? Waiting for your reply sir.”',
    whyItFails:
      'Adds zero value and puts an awkward guilt burden on a busy clinician.',
    strongPhrase:
      '“Hi Dr. Kapoor, sharing a quick 3-line summary of the five clinic pages and the 14-day handover checklist we discussed so it is easy to review with your partner. Would a 5-minute call tomorrow at 4 PM help clear any remaining questions, or would you prefer we pause this for now?”',
    whyItWorks:
      'Value-first, concise, and gives safe permission to pause—which dramatically increases honest replies.',
    deliveryTip: 'Keep WhatsApp messages short enough to read without tapping "Read more".',
  },
  {
    id: 'art-11',
    category: 'Voice & Tone',
    context: 'Handling silence after stating the price or timeline',
    weakPhrase: '“It is ₹10,000... and actually if you want we can check if there is any flexibility or extra pages...”',
    whyItFails:
      'Nervous babbling during a 2-second thinking pause signals insecurity and invites haggling.',
    strongPhrase:
      '“The defined five-page package is ₹10,000, launched in 14 days with full admin handover.” [Pause silently while the doctor processes]',
    whyItWorks:
      'Silence shows quiet confidence and gives the buyer mental space to respond thoughtfully.',
    deliveryTip: 'Mute your urge to fill silence—count to 3 slowly in your head.',
  },
  {
    id: 'art-12',
    category: 'Voice & Tone',
    context: 'Ending a call where the doctor needs partner approval',
    weakPhrase: '“Okay Doctor, talk to your partner and call me whenever you are ready!”',
    whyItFails:
      'Leaves the next step completely open-ended; busy doctors rarely remember to call back.',
    strongPhrase:
      '“That makes total sense. Let me send a clean 1-page breakdown your partner can read in two minutes, and let’s pencil in a brief 5-minute check-in on Friday at 11:30 AM—if you need to shift the time, just drop a quick text.”',
    whyItWorks:
      'Equips the doctor to advocate clearly to their partner and anchors a low-friction next touchpoint.',
    deliveryTip: 'Offer one concrete day and time rather than asking "When should I call?"',
  },
];

export const PRE_CALL_WARMUP_ITEMS: WarmupCheckItem[] = [
  {
    id: 'warmup-posture',
    title: 'Posture & Breath Reset (30 seconds)',
    detail: 'Sit tall or stand up, drop your shoulders, and take two slow breaths so your opening voice sounds steady and grounded.',
  },
  {
    id: 'warmup-opener',
    title: 'Rehearse Your 30-Second Permission Opener Once Aloud',
    detail: 'Say your name, Dental Monkey, and clinic observation out loud once—confirming a calm downward inflection on your name.',
  },
  {
    id: 'warmup-clinic-note',
    title: 'Check One Real Fact About the Next 5 Clinics',
    detail: 'Verify whether each clinic has a missing website button on Google Maps, outdated contact info, or strong reviews with no site.',
  },
  {
    id: 'warmup-guardrails',
    title: 'Refresh the 2 Golden Guardrails',
    detail: 'Never promise #1 Google rankings or fixed patient numbers, and never guess GST, Year 2 renewals, or licence terms—confirm in writing.',
  },
];

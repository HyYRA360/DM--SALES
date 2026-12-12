import type {
  CommercialDetail,
  DeliveryPhase,
  GuardrailScenario,
  ObjectionCategory,
  OfferPillar,
} from '../types/playbook';

export const OFFER_SUMMARY = {
  campaignPrice: 10000,
  statedValuation: 54551,
  statedSaving: 44551,
  corePagesCount: 5,
  launchDays: 14,
  campaignName: '100x Foundation Campaign',
  tagline: 'A practical answer guide for selling the ₹10,000 Dental Clinic Website Package',
  positioningNote:
    'One defined website package. Sell the scope, clarity and ownership—not an unrealistic promise of rankings or guaranteed patients.',
  purpose:
    'This playbook is written for Dental Monkey salespeople handling the 50 objections in the uploaded offer document. Each answer starts with a direct response, then explains what the prospect is really asking, how to handle the conversation, an illustrative scenario and a natural next question. The examples are hypothetical training illustrations—not real client case studies.',
  scopeNote:
    'This playbook covers the ₹10,000 Dental Clinic Website Package offer over the coming 90 days. It reflects the defined package and objection list without inventing unapproved products or separate roadmaps.',
};

export const CATEGORIES: ObjectionCategory[] = [
  {
    id: 'pricing-skepticism',
    index: '01',
    title: 'Pricing Skepticism',
    shortTitle: 'Pricing',
    rangeLabel: 'Q01–Q10',
    summary:
      'Handle price-catch doubts, Year 2 renewals, GST clarity, agency plugin licences, SSL, minor edits, and payment milestones.',
    count: 10,
  },
  {
    id: 'need-value-return',
    index: '02',
    title: 'Need, Value & Return',
    shortTitle: 'Value & ROI',
    rangeLabel: 'Q11–Q20',
    summary:
      'Position the website alongside Google Business Profile, referrals, Practo/JustDial, Instagram, WhatsApp, SEO foundations, and Tier-2/3 towns.',
    count: 10,
  },
  {
    id: 'credibility-risk',
    index: '03',
    title: 'Credibility & Risk',
    shortTitle: 'Credibility',
    rangeLabel: 'Q21–Q28',
    summary:
      'Build trust as a new agency with transparent demos, process clarity, dental copy approval, and ethical advertising discipline.',
    count: 8,
  },
  {
    id: 'technical-scope-content',
    index: '04',
    title: 'Technical, Scope & Content',
    shortTitle: 'Technical & Scope',
    rangeLabel: 'Q29–Q39',
    summary:
      'Clarify the 5-page scope, future expansion, 3 blogs, clinic photos, patient consent, Google Reviews, speed, hosting, email, and software.',
    count: 11,
  },
  {
    id: 'ownership-handover',
    index: '05',
    title: 'Ownership & Handover',
    shortTitle: 'Ownership',
    rangeLabel: 'Q40–Q44',
    summary:
      'Break down domain registrant ownership, admin login handover, exit backups, routine self-updates, and dashboard walkthrough scope.',
    count: 5,
  },
  {
    id: 'timeline-decisions',
    index: '06',
    title: 'Timeline & Decisions',
    shortTitle: 'Timeline',
    rangeLabel: 'Q45–Q50',
    summary:
      'Navigate the 14-day launch schedule, doctor time commitment, revisions, clinic renovation timing, partner approvals, and ₹5,000 freelancer quotes.',
    count: 6,
  },
];

export const HOW_TO_USE_STEPS: string[] = [
  'Lead with the direct answer. Do not hide the answer behind a long pitch.',
  'Find the concern underneath the words: price risk, trust, time, control, clinical reputation or expected return.',
  'Explain only the features included in the written package. If a detail is not specified, say you will confirm it and follow up in writing.',
  'Use the illustrative scenario to make the value concrete. Never present a hypothetical example as a Dental Monkey client result.',
  'Finish with one useful question that moves the conversation towards a decision or identifies the remaining blocker.',
];

export const SALES_PRINCIPLES: { title: string; description: string }[] = [
  {
    title: 'Clarity before persuasion',
    description:
      'A buyer who understands the scope, price, renewals and ownership can make a confident decision. Avoid pressure and avoid hiding exclusions.',
  },
  {
    title: 'Diagnose before pitching',
    description:
      'Ask about the clinic’s current patient journey, referral sources, priority treatments and operational needs. Tie the package to a real gap.',
  },
  {
    title: 'Proof over claims',
    description:
      'Show a working demo, itemised scope, written terms and a real handover checklist. Do not invent testimonials, results or credentials.',
  },
  {
    title: 'Reduce perceived risk',
    description:
      'Use the 14-day stages, clinic-owned domain, preview and administrator handover as concrete risk-reduction points. Do not promise what is not in writing.',
  },
  {
    title: 'Make the comparison fair',
    description:
      'Compare like-for-like deliverables with competing proposals. A cheaper or simpler option can be right for a clinic with a smaller requirement.',
  },
];

export const OFFER_PILLARS: OfferPillar[] = [
  {
    id: 'digital-real-estate',
    name: 'Digital real estate',
    items: [
      { label: 'Domain (annual)', value: 750 },
      { label: 'Web hosting (annual)', value: 2500 },
      { label: 'Professional clinic email', value: 1000 },
    ],
    statedValue: 4250,
  },
  {
    id: 'premium-software-engine',
    name: 'Premium software engine',
    items: [
      { label: 'Astra Pro', value: 6392 },
      { label: 'WP Rocket', value: 5463 },
      { label: 'Elementor Pro', value: 6482 },
      { label: 'Rank Math Pro', value: 10464 },
    ],
    statedValue: 28801,
  },
  {
    id: 'custom-build-content-trust',
    name: 'Custom build, content & trust',
    items: [
      { label: 'Five-page development', value: 7500 },
      { label: 'Five-page copywriting', value: 2500 },
      { label: 'Basic on-page SEO', value: 5000 },
      { label: 'Three blogs', value: 3000 },
      { label: 'Images and graphics', value: 1000 },
    ],
    statedValue: 19000,
  },
  {
    id: 'peace-of-mind-support',
    name: 'Peace of mind & support',
    items: [
      { label: 'One-year technical maintenance', value: 1000 },
      { label: 'One-year minor-update support', value: 1500 },
    ],
    statedValue: 2500,
  },
];

export const INCLUDED_PAGES: { number: string; title: string; focus: string }[] = [
  {
    number: '01',
    title: 'Home',
    focus: 'Core clinic positioning, trust cues, key treatments overview, and appointment call-to-action.',
  },
  {
    number: '02',
    title: 'About the Doctor(s) / Clinic',
    focus: 'Doctor qualifications, biographies, clinic philosophy, facility overview, and genuine photos.',
  },
  {
    number: '03',
    title: 'Treatments & Services',
    focus: 'Structured sections covering preventive, restorative, cosmetic, or orthodontic care as offered.',
  },
  {
    number: '04',
    title: 'Patient Reviews / Smile Gallery',
    focus: 'Verified patient feedback route and consented, dentist-approved clinic visuals.',
  },
  {
    number: '05',
    title: 'Contact & Appointment Booking',
    focus: 'Clinic timings, address, directions, enquiry form, and WhatsApp click-to-chat trigger.',
  },
];

export const DELIVERY_SEQUENCE: DeliveryPhase[] = [
  {
    days: 'Days 1–2',
    title: 'Discovery & Asset Collection',
    description:
      '20-minute discovery call; clinic shares treatments, doctor biographies, photographs and timings.',
  },
  {
    days: 'Days 3–10',
    title: 'Build, Content & Technical Setup',
    description:
      'Website build, dental copywriting, three blogs, speed setup and SEO configuration.',
  },
  {
    days: 'Days 11–14',
    title: 'Review, Launch & Handover',
    description:
      'Clinic reviews the preview, requests agreed tweaks, then launch and full administrator handover.',
  },
];

export const COMMERCIAL_DETAILS_TO_CONFIRM: CommercialDetail[] = [
  {
    id: 'gst-treatment',
    title: 'GST treatment of ₹10,000',
    detail:
      'The proposal does not say whether GST is included or additional. Finance must approve the exact invoice wording and total.',
    relatedQuestionNumbers: [3],
  },
  {
    id: 'year-2-email-renewal',
    title: 'Year 2 clinic email renewal',
    detail:
      'The package lists professional email as an annual item, but the renewal paragraph mentions only domain and hosting at about ₹3,250. Confirm whether the email renews separately and at what cost.',
    relatedQuestionNumbers: [2, 4, 38],
  },
  {
    id: 'agency-plugin-continuity',
    title: 'Agency-plugin licence continuity',
    detail:
      'Confirm plugin-by-plugin what happens to updates, support and premium features if the clinic stops using Dental Monkey or the agency licence is not renewed.',
    relatedQuestionNumbers: [4, 5, 6, 40],
  },
  {
    id: 'ssl-certificate',
    title: 'SSL certificate',
    detail:
      'Hosting is listed, but SSL is not itemised. Confirm the plan’s SSL provision, setup and renewal.',
    relatedQuestionNumbers: [8],
  },
  {
    id: 'payment-schedule',
    title: 'Payment schedule',
    detail: 'No upfront or milestone schedule is stated. Publish the approved payment terms.',
    relatedQuestionNumbers: [10, 45],
  },
  {
    id: 'revision-rounds-sla',
    title: 'Revision rounds and service levels',
    detail:
      'The document allows review and tweaks but does not define revision rounds, minor-edit limits or response times.',
    relatedQuestionNumbers: [9, 36, 47],
  },
  {
    id: 'photography-scope',
    title: 'Photography',
    detail: 'Curated images and graphics are listed; an on-site photoshoot is not.',
    relatedQuestionNumbers: [32, 48],
  },
  {
    id: 'appointment-system',
    title: 'Appointment system',
    detail:
      'Appointment prompts and WhatsApp/call-to-action routes are listed; automated live-slot booking is not.',
    relatedQuestionNumbers: [18, 19],
  },
  {
    id: 'reviews-and-clinic-software',
    title: 'Google Reviews embedding and clinic software',
    detail:
      'Neither a live review widget nor integration with practice-management software is expressly included.',
    relatedQuestionNumbers: [34, 39],
  },
  {
    id: 'hosting-provider-plan',
    title: 'Hosting provider and plan',
    detail:
      'The source’s cost-verification image shows a Hostinger checkout. Verify the current production provider, plan, server region and renewal price before reusing that image or making a claim.',
    relatedQuestionNumbers: [37, 38],
  },
  {
    id: 'exit-backup-transfer',
    title: 'Full exit backup and code/licence transfer',
    detail:
      'The offer promises ownership, admin access and no lock-in, but the exact migration-ready backup contents and third-party licence transfer terms need to be written down.',
    relatedQuestionNumbers: [40, 41, 42],
  },
];

export const NEVER_PROMISE_OUTCOMES: string[] = [
  'Number-one Google rankings, a guaranteed ranking date or a fixed number of new patients.',
  'A guaranteed website load time on every device and network.',
  'Perpetual updates or transferable ownership of third-party agency software licences.',
  'Unlimited pages, unlimited revisions, unlimited training or unlimited content changes.',
  'An automated booking calendar, CRM integration, Google Workspace, live review widget or on-site photoshoot unless separately confirmed.',
  'Patient-image publication without documented permission and clinic approval.',
  'Fake testimonials, invented client case studies, misleading clinical outcomes or artificial campaign scarcity.',
];

export const SIMPLE_CLOSE_SCRIPT = {
  quote:
    '“Based on what we have discussed, the package gives your clinic a five-page website with the core content, local SEO setup, three patient-education blogs, domain, hosting, clinic email and first-year support. I have also shown you the points we will confirm in writing—especially the final tax amount, renewals and software-licence terms. Is there anything about the scope, ownership or timing that still prevents you from moving forward?”',
  discipline:
    'If the prospect says yes, document the decision and send the approved proposal. If they say no, identify the remaining concern. If they need another decision-maker, make the next step easy. The goal is a clear decision, not a pressured yes.',
};

export const SOURCE_AND_COMPLIANCE_NOTES = {
  primarySource:
    'Primary source: the uploaded document “_questions .docx”, titled “Dental Monkey — Complete Clinic Website Package Valuation” / “Digital Clinic Foundation Package: Complete Valuation & Deliverables”. The itemised package and process are drawn from pages 1–10; the domain/hosting/email and software price-verification graphics appear on pages 11–12; the objection list appears on pages 13–18.',
  ethicsReference:
    'External ethics reference used for advertising-related answers: Revised Dentists (Code of Ethics) Regulations, 2014, including clause 8.2.9 on factual websites and the prohibition on misleading statements. This is a reference for discussion, not legal advice; confirm current applicability and any later amendments with the clinic’s professional adviser.',
};

export const QUICK_SEARCH_SUGGESTIONS: string[] = [
  'GST',
  'renewal',
  'WordPress',
  'Google Business Profile',
  'WhatsApp',
  '₹5,000 freelancer',
  'rankings',
  'photoshoot',
];

export const GUARDRAIL_SCENARIOS: GuardrailScenario[] = [
  {
    id: 'gr-1',
    statement: 'Tell the dentist their Year 2 total renewal is strictly ₹3,250 for everything including email and Pro plugins.',
    isAllowed: false,
    explanation:
      'Do not describe ₹3,250 as the complete Year 2 bill. The source estimates ₹3,250 for domain plus hosting only; professional clinic email is listed as an annual item and plugin continuity depends on agency-licence terms.',
    relatedQuestionNumber: 4,
    categoryId: 'pricing-skepticism',
  },
  {
    id: 'gr-2',
    statement: 'Confirm the domain will be registered in the clinic’s own name so the clinic owns its web address.',
    isAllowed: true,
    explanation:
      'Supported by the offer. The package includes one annual domain registration (indicative value ₹750) registered in the clinic’s name, subject to availability.',
    relatedQuestionNumber: 7,
    categoryId: 'pricing-skepticism',
  },
  {
    id: 'gr-3',
    statement: 'Promise that the ₹10,000 package includes automated live-slot appointment booking synced to the clinic calendar.',
    isAllowed: false,
    explanation:
      'The package includes a Contact & Appointment Booking page, appointment prompts, and WhatsApp click-to-chat triggers—not an automated live-slot calendar or clinic-software sync unless separately scoped.',
    relatedQuestionNumber: 18,
    categoryId: 'need-value-return',
  },
  {
    id: 'gr-4',
    statement: 'Explain that Rank Math Pro and basic on-page SEO build a strong foundation, while ongoing monthly SEO is a separate activity.',
    isAllowed: true,
    explanation:
      'Accurate and transparent. Never guarantee a #1 Google ranking or imply that three blogs and initial on-page setup equal an ongoing monthly SEO campaign.',
    relatedQuestionNumber: 17,
    categoryId: 'need-value-return',
  },
  {
    id: 'gr-5',
    statement: 'Tell a skeptical clinic owner that only 2 slots remain in the 100x campaign so they must pay today.',
    isAllowed: false,
    explanation:
      'Never manufacture urgency or artificial campaign scarcity. Only mention slot limits if they are real and verifiable.',
    relatedQuestionNumber: 1,
    categoryId: 'pricing-skepticism',
  },
  {
    id: 'gr-6',
    statement: 'Label a concept demo honestly as a demonstration and let the clinic inspect the scope, 14-day stages, and handover checklist.',
    isAllowed: true,
    explanation:
      'Honesty builds credibility. Never pretend a concept demo is a live client website or invent dentist testimonials.',
    relatedQuestionNumber: 22,
    categoryId: 'credibility-risk',
  },
  {
    id: 'gr-7',
    statement: 'Describe the included clinic mailbox as Google Workspace with shared team calendars and Drive.',
    isAllowed: false,
    explanation:
      'Do not call the included inbox Google Workspace unless that exact product is purchased and provisioned. Confirm whether it is provider webmail or Google Workspace before setup.',
    relatedQuestionNumber: 38,
    categoryId: 'technical-scope-content',
  },
  {
    id: 'gr-8',
    statement: 'Require the treating dentist to verify clinical descriptions and confirm documented patient consent before publishing smile-makeover photos.',
    isAllowed: true,
    explanation:
      'Essential for clinical accuracy and ethical compliance under the Revised Dentists (Code of Ethics) Regulations, 2014.',
    relatedQuestionNumber: 33,
    categoryId: 'technical-scope-content',
  },
  {
    id: 'gr-9',
    statement: 'Guarantee the website will load in under 2 seconds on every mobile phone and network.',
    isAllowed: false,
    explanation:
      'Speed is measured, not guaranteed universally. WP Rocket and image optimisation target fast performance, but real load times vary by device, network, and scripts.',
    relatedQuestionNumber: 35,
    categoryId: 'technical-scope-content',
  },
  {
    id: 'gr-10',
    statement: 'Respect a ₹5,000 freelancer quote and walk through a calm, item-by-item deliverables comparison with the clinic owner.',
    isAllowed: true,
    explanation:
      'Fair comparison is a core Dental Monkey principle. Never attack competitors; let the clinic compare deliverables, renewals, ownership, and support like for like.',
    relatedQuestionNumber: 50,
    categoryId: 'timeline-decisions',
  },
];

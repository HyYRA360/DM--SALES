export type CategoryId =
  | 'pricing-skepticism'
  | 'need-value-return'
  | 'credibility-risk'
  | 'technical-scope-content'
  | 'ownership-handover'
  | 'timeline-decisions';

export interface ObjectionCategory {
  id: CategoryId;
  index: string;
  title: string;
  shortTitle: string;
  rangeLabel: string;
  summary: string;
  count: number;
}

export interface ObjectionScript {
  number: number;
  code: string;
  categoryId: CategoryId;
  question: string;
  directAnswer: string;
  reallyAsking: string;
  salespersonMove: string;
  illustrativeExample: string;
  nextQuestion: string;
  doNotPromise: string;
}

export interface OfferPillar {
  id: string;
  name: string;
  items: { label: string; value: number }[];
  statedValue: number;
}

export interface DeliveryPhase {
  days: string;
  title: string;
  description: string;
}

export interface CommercialDetail {
  id: string;
  title: string;
  detail: string;
  relatedQuestionNumbers: number[];
}

export interface GuardrailScenario {
  id: string;
  statement: string;
  isAllowed: boolean;
  explanation: string;
  relatedQuestionNumber: number;
  categoryId: CategoryId;
}

export type AppView =
  | 'overview'
  | 'objections'
  | 'article'
  | 'offer'
  | 'roleplay'
  | 'sales-academy'
  | 'ai-coach';

export type PracticeStatus = 'unpracticed' | 'needs-review' | 'mastered';

export interface PersistedPlaybookState {
  bookmarks: number[];
  practiceStatus: Record<number, PracticeStatus>;
  confirmedCommercialIds: string[];
  recentViewed: number[];
}

export type CoachMode = 'coach' | 'clinic-roleplay';

export interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface SmartMatchItem {
  questionNumber: number;
  code: string;
  categoryId: CategoryId;
  question: string;
  directAnswer: string;
  similarity: number;
  matchPercent: number;
}

export interface DecisionNoulGate {
  key: string;
  label: string;
  passed: boolean;
  probability: number;
  confidence: number;
}

export interface ReplyGradeResult {
  markOutOf10: number;
  overallPercent: number;
  rawScore: number;
  maxScore: number;
  rubricLabel: string;
  rubricConfidence: number;
  detectedCategory: string;
  detectedCategoryConfidence: number;
  gates: DecisionNoulGate[];
}

export interface ObjectionTriageResult {
  categoryId: string;
  categoryConfidence: number;
  categoryProbabilities: Record<string, number>;
  urgencyScore: number;
  urgencyPercent: number;
  urgencyLabel: string;
  needsCommercialConfirmation: boolean;
  commercialConfirmationProb: number;
}

export type MockTestSetId =
  | 'random-mock'
  | 'test-1'
  | 'test-2'
  | 'test-3'
  | 'test-4'
  | 'test-5';

export interface MockTestDefinition {
  id: MockTestSetId;
  title: string;
  shortLabel: string;
  rangeLabel: string;
  description: string;
  questionCount: number;
}

export interface MockTestQuestionAttempt {
  questionNumber: number;
  code: string;
  question: string;
  categoryId: CategoryId;
  userReply: string;
  grade: ReplyGradeResult;
}

export interface CompletedMockTest {
  id: string;
  testSetId: MockTestSetId;
  testTitle: string;
  completedAt: string;
  totalMarks: number;
  maxMarks: number;
  averageOutOf10: number;
  band: 'Distinction' | 'Passed' | 'Needs Coaching';
  questionMarks: { code: string; questionNumber: number; markOutOf10: number }[];
}



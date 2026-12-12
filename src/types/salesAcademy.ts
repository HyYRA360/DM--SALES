export type SkillTrackId =
  | 'cold-calling'
  | 'persuasion'
  | 'articulation'
  | 'discovery'
  | 'objection-craft'
  | 'closing-followup';

export interface SkillTrack {
  id: SkillTrackId;
  index: string;
  title: string;
  shortTitle: string;
  summary: string;
  outcome: string;
}

export interface SkillLesson {
  id: string;
  trackId: SkillTrackId;
  code: string;
  title: string;
  readMinutes: number;
  level: 'Foundation' | 'Intermediate' | 'Advanced';
  summary: string;
  coreConcept: string;
  stepByStep: string[];
  dentalMonkeyExample: {
    situation: string;
    script: string;
  };
  commonMistake: string;
  practiceDrill: string;
  relatedQuestionNumbers: number[];
}

export type LegendFocusArea =
  | 'Cold Calling'
  | 'Discovery'
  | 'Persuasion'
  | 'Negotiation'
  | 'Closing';

export interface SalesLegend {
  id: string;
  name: string;
  methodology: string;
  focusArea: LegendFocusArea;
  tagline: string;
  era: string;
  corePhilosophy: string;
  signatureTechniques: {
    name: string;
    explanation: string;
  }[];
  dentalMonkeyApplication: {
    scenario: string;
    dialogue: string;
  };
  ethicalBoundary: string;
  relatedQuestionNumbers: number[];
}

export type ArticulationCategory =
  | 'Cold Opening'
  | 'Price & Value'
  | 'Handling Brush-Offs'
  | 'Closing & Follow-Up'
  | 'Voice & Tone';

export interface ArticulationUpgrade {
  id: string;
  category: ArticulationCategory;
  context: string;
  weakPhrase: string;
  whyItFails: string;
  strongPhrase: string;
  whyItWorks: string;
  deliveryTip: string;
}

export interface WarmupCheckItem {
  id: string;
  title: string;
  detail: string;
}

export interface AcademyProgressState {
  completedLessonIds: string[];
  studiedLegendIds: string[];
  checkedWarmupIds: string[];
}

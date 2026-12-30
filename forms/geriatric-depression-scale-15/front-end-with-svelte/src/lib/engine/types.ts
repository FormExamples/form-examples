export interface AssessmentData {
  context: {
    clinicianName: string;
    clinicianRole: string;
    assessedAt: string;
    careSetting: string;
  };
  identification: {
    patientIdentifier: string;
  };
  gds: {
    q1Satisfied: string;
    q2DroppedActivities: string;
    q3LifeEmpty: string;
    q4OftenBored: string;
    q5GoodSpirits: string;
    q6AfraidBad: string;
    q7FeelHappy: string;
    q8FeelHelpless: string;
    q9StayHome: string;
    q10MemoryProblems: string;
    q11WonderfulAlive: string;
    q12FeelWorthless: string;
    q13FullOfEnergy: string;
    q14Hopeless: string;
    q15OthersBetterOff: string;
  };
  note: {
    clinicalNotes: string;
  };
}

export interface FiredRule {
  id: string;
  instrument: string;
  points: number;
  band: string;
  category: string;
  description: string;
}

export interface FlaggedIssue {
  id: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  description: string;
  suggestedAction: string;
}

export interface TestResultFlag {
  flagId: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  description: string;
  suggestedAction: string;
}

export interface GradingResult {
  score?: number | null;
  riskBand?: string;
  resultClassification?: string;
  abnormalitySeverity?: string;
  reportingCategory?: string;
  reportCompletenessPercent?: number;
  followUpUrgency?: string;
  targetTimeframe?: string;
  recommendation?: string;
  recommendedAction: string;
  complete: boolean;
  provisional: boolean;
  missingItems: string[];
  firedRules: FiredRule[];
  flaggedIssues?: FlaggedIssue[];
  flags?: TestResultFlag[];
  [key: string]: unknown;
}

export interface AssessmentRow {
  id: string;
  patientIdentifier: string;
  patientName: string;
  assessedDate: string;
  score: number | string | null;
  riskBand: string;
  flagCount: number;
}

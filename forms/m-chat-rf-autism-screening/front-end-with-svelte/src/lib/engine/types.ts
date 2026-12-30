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
  partA: {
    q1FollowsPoint: string;
    q2SuspectedDeaf: string;
    q3PretendPlay: string;
    q4ClimbsThings: string;
    q5UnusualFingerMovements: string;
    q6PointsToAsk: string;
    q7PointsToShow: string;
    q8InterestInChildren: string;
    q9ShowsObjects: string;
    q10RespondsToName: string;
  };
  partB: {
    q11SmilesBack: string;
    q12UpsetByNoise: string;
    q13Walks: string;
    q14EyeContact: string;
    q15CopiesActions: string;
    q16LooksWhereYouLook: string;
    q17SeeksAttention: string;
    q18UnderstandsInstructions: string;
    q19ChecksFaceWhenNew: string;
    q20LikesMovement: string;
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

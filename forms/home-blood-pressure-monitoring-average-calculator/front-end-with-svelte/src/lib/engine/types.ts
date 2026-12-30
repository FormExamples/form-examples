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
  bp: {
    day2Sbp: number | null;
    day2Dbp: number | null;
    day3Sbp: number | null;
    day3Dbp: number | null;
    day4Sbp: number | null;
    day4Dbp: number | null;
    day5Sbp: number | null;
    day5Dbp: number | null;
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

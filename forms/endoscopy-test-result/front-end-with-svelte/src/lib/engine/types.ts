export interface AssessmentData {
  originatingRequestReference: string;
  reportStatus: string;
  performedDate: string;
  reportedDate: string;
  procedure: string;
  extentReached: string;
  preparationQuality: string;
  sedationUsed: boolean;
  clinicalHistory: string;
  massOrMalignancy: boolean;
  activeBleeding: boolean;
  varicesFound: boolean;
  strictureFound: boolean;
  ulcerFound: boolean;
  barrettsOesophagus: boolean;
  polypsFound: boolean;
  inflammationFound: boolean;
  biopsyTaken: boolean;
  complication: string;
  findingsNarrative: string;
  impression: string;
  reportingCategory: string;
  recommendedFollowUp: string;
  criticalResultCommunicated: boolean;
  reportedTo: string;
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

export interface ReportRow {
  id: string;
  patientName: string;
  procedure: string;
  reportStatus: string;
  reportedDate: string;
  resultClassification: string;
  abnormalitySeverity: string;
  followUpUrgency: string;
  reportCompletenessPercent: number;
  flagCount: number;
}

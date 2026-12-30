export interface AssessmentData {
  originatingRequestReference: string;
  reportStatus: string;
  performedDate: string;
  reportedDate: string;
  scanType: string;
  gestationWeeks: number | null;
  fetalCount: number | null;
  scanAdequacy: string;
  clinicalHistory: string;
  ectopicPregnancy: boolean;
  absentCardiacActivity: boolean;
  vasaPraevia: boolean;
  absentReversedDoppler: boolean;
  placentaPraevia: boolean;
  fetalGrowthRestriction: boolean;
  structuralAnomaly: boolean;
  oligohydramnios: boolean;
  shortenedCervix: boolean;
  breechPresentation: boolean;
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
  scanType: string;
  reportStatus: string;
  reportedDate: string;
  resultClassification: string;
  abnormalitySeverity: string;
  followUpUrgency: string;
  reportCompletenessPercent: number;
  flagCount: number;
}

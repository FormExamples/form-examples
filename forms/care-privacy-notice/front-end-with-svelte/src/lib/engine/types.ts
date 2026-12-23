// The state and result of the privacy notice. Both front-ends use this shape: it
// is the one the HTML form keeps, exports and imports.

/** The practice details printed in the notice. */
export interface PracticeConfig {
  practiceName: string;
  practiceAddress: string;
  dpoName: string;
  dpoContactDetails: string;
  researchOrganisations: string;
  dataSharingPartners: string;
}

export interface Acknowledgment {
  checked: boolean;
  patientName: string;
  date: string;
}

export interface AssessmentData {
  config: PracticeConfig;
  acknowledgment: Acknowledgment;
  /** When the form was submitted, or null. */
  submittedAt: string | null;
}

export type CompletenessStatus = 'complete' | 'incomplete';

/** One required answer. The rule fires while the answer is missing. */
export interface ValidationRule {
  id: string;
  category: string;
  description: string;
  field: string;
  answered: (data: AssessmentData) => boolean;
}

export interface FiredRule {
  id: string;
  category: string;
  description: string;
  field: string;
}

export interface AdditionalFlag {
  id: string;
  category: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
}

export interface GradingResult {
  overallStatus: CompletenessStatus;
  completenessPercent: number;
  firedRules: FiredRule[];
  additionalFlags: AdditionalFlag[];
}

/** The grading, and when it was made. */
export interface AssessmentReport extends GradingResult {
  timestamp: string;
}

export interface StepConfig {
  number: number;
  title: string;
  shortTitle: string;
  section: 'config' | 'acknowledgment' | 'privacyNotice';
}

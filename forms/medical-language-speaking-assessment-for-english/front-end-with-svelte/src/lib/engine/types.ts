// The state and result of the speaking assessment. Both front-ends use this
// shape: it is the one the HTML form keeps, exports and imports.

/** A linguistic rating, 0-6; null = not yet rated. */
export type LinguisticBand = number | null;
/** A clinical communication rating, 0-3; null = not yet rated. */
export type ClinicalBand = number | null;

export type SafetyCriticality = 'low' | 'standard' | 'high' | '';

export interface CandidateDetails {
  candidateId: string;
  candidateName: string;
  examinerName: string;
  testCentre: string;
  testDate: string;
  /** Always `medicine` on this form. */
  profession: string;
  firstLanguage: string;
  countryOfTraining: string;
  yearsOfExperience: '0-2' | '3-5' | '6-10' | '11+' | '';
}

export interface RolePlayContext {
  scenarioTitle: string;
  scenarioSummary: string;
  patientRole: string;
  setting: string;
  safetyCriticality: SafetyCriticality;
  examinerNotes: string;
}

/** The four linguistic criteria, rated once in each role-play. */
export interface LinguisticRating {
  intelligibility: LinguisticBand;
  fluency: LinguisticBand;
  appropriatenessOfLanguage: LinguisticBand;
  resourcesOfGrammarAndExpression: LinguisticBand;
}

/** The five clinical communication indicators, rated once over both role-plays. */
export interface ClinicalIndicators {
  relationshipBuilding: ClinicalBand;
  understandingPatientPerspective: ClinicalBand;
  providingStructure: ClinicalBand;
  informationGathering: ClinicalBand;
  informationGiving: ClinicalBand;
  examinerNotes: string;
}

export interface AssessmentData {
  candidate: CandidateDetails;
  rolePlay1: RolePlayContext;
  rolePlay2: RolePlayContext;
  linguisticRolePlay1: LinguisticRating;
  linguisticRolePlay2: LinguisticRating;
  clinicalIndicators: ClinicalIndicators;
}

/** `''` = withheld because a criterion is not rated. */
export type OETGrade = 'A' | 'B' | 'C+' | 'C' | 'D' | 'E' | '';

export type FlagPriority = 'high' | 'medium' | 'low';

export interface Anchor {
  value: number;
  label: string;
  description: string;
}

interface CriterionBase {
  id: string;
  label: string;
  description: string;
  maxScore: number;
  anchors: Anchor[];
}

export interface LinguisticCriterion extends CriterionBase {
  domain: 'linguistic';
  dataField: keyof LinguisticRating;
}

export interface ClinicalCriterion extends CriterionBase {
  domain: 'clinical';
  dataField: Exclude<keyof ClinicalIndicators, 'examinerNotes'>;
}

export type Criterion = LinguisticCriterion | ClinicalCriterion;

export interface CriterionScore {
  id: string;
  domain: 'linguistic' | 'clinical';
  label: string;
  maxScore: number;
  rolePlay1Score: number | null;
  rolePlay2Score: number | null;
  /** The score that counts; null until every rating it needs is given. */
  meanScore: number | null;
}

export interface FiredRule {
  id: string;
  category: string;
  description: string;
  score: number;
}

export interface GradingResult {
  linguisticTotal: number | null;
  clinicalTotal: number | null;
  rawTotal: number | null;
  scaledScore: number | null;
  grade: OETGrade;
  /** True when `grade` is the best still possible, not the final grade. */
  provisional: boolean;
  missingItems: string[];
  perCriterionScores: CriterionScore[];
  firedRules: FiredRule[];
}

export interface AdditionalFlag {
  id: string;
  category: string;
  message: string;
  priority: FlagPriority;
}

export interface AssessmentReport {
  grading: GradingResult;
  additionalFlags: AdditionalFlag[];
  timestamp: string;
}

export interface StepConfig {
  number: number;
  title: string;
  shortTitle: string;
  section: string;
}

// ──────────────────────────────────────────────
// Core assessment data types
// ──────────────────────────────────────────────

export type YesNo = 'yes' | 'no' | '';
export type Sex = 'male' | 'female' | 'other' | '';
export type AllergySeverity = 'mild' | 'moderate' | 'anaphylaxis' | '';
export type SmokingStatus = 'current' | 'ex' | 'never' | '';
/** MRC dyspnoea scale, 1-5. */
export type DyspnoeaGrade = '1' | '2' | '3' | '4' | '5' | '';
/** Modified MRC dyspnoea scale, 0-4. */
export type MmrcGrade = '0' | '1' | '2' | '3' | '4' | '';
export type SputumFrequency = 'none' | 'occasional' | 'daily' | 'copious' | '';

export interface Demographics {
  givenName: string;
  familyName: string;
  dateOfBirth: string;
  sex: Sex;
  weight: number | null;
  height: number | null;
  bmi: number | null;
}

export interface ChiefComplaint {
  primarySymptom: string;
  symptomDuration: string;
  dyspnoeaGradeMRC: DyspnoeaGrade;
}

export interface Spirometry {
  fev1: number | null;
  fvc: number | null;
  fev1FvcRatio: number | null;
  fev1PercentPredicted: number | null;
  bronchodilatorResponse: YesNo;
}

export interface SymptomAssessment {
  catScore: number | null;
  mmrcDyspnoea: MmrcGrade;
  coughFrequency: 'none' | 'occasional' | 'daily' | 'persistent' | '';
  sputumProduction: SputumFrequency;
}

export interface ExacerbationHistory {
  exacerbationsPerYear: number | null;
  hospitalizationsPerYear: number | null;
  icuAdmissions: number | null;
  intubationHistory: YesNo;
}

export interface Medication {
  name: string;
  dose: string;
  frequency: string;
}

export interface CurrentMedications {
  saba: YesNo;
  laba: YesNo;
  lama: YesNo;
  ics: YesNo;
  oralCorticosteroids: YesNo;
  oxygenTherapy: YesNo;
  oxygenLitresPerMinute: number | null;
  nebulizers: YesNo;
  otherMedications: Medication[];
}

export interface Allergy {
  allergen: string;
  reaction: string;
  severity: AllergySeverity;
}

export interface Comorbidities {
  cardiovascularDisease: YesNo;
  cardiovascularDetails: string;
  diabetes: YesNo;
  osteoporosis: YesNo;
  depression: YesNo;
  lungCancer: YesNo;
  lungCancerDetails: string;
  otherComorbidities: string;
}

export interface SmokingExposures {
  smokingStatus: SmokingStatus;
  packYears: number | null;
  occupationalExposures: YesNo;
  occupationalDetails: string;
  biomassFuelExposure: YesNo;
}

export interface FunctionalStatus {
  exerciseTolerance:
    'unable' | 'light-housework' | 'climb-stairs' | 'moderate-exercise' | 'vigorous-exercise' | '';
  sixMinuteWalkDistance: number | null;
  oxygenSaturationRest: number | null;
  oxygenSaturationExertion: number | null;
  adlLimitations: YesNo;
  adlDetails: string;
}

// ──────────────────────────────────────────────
// Full assessment data model
// ──────────────────────────────────────────────

export interface AssessmentData {
  demographics: Demographics;
  chiefComplaint: ChiefComplaint;
  spirometry: Spirometry;
  symptomAssessment: SymptomAssessment;
  exacerbationHistory: ExacerbationHistory;
  currentMedications: CurrentMedications;
  allergies: Allergy[];
  comorbidities: Comorbidities;
  smokingExposures: SmokingExposures;
  functionalStatus: FunctionalStatus;
}

// ──────────────────────────────────────────────
// GOLD staging types
// ──────────────────────────────────────────────

/** GOLD Stage I-IV based on FEV1 % predicted */
export type GoldStage = 1 | 2 | 3 | 4;

/** Whether spirometry gives a GOLD grade; 'not-copd' is FEV1/FVC of 0.70 or more. */
export type GoldStatus = 'graded' | 'not-copd' | 'incomplete';

/** GOLD A/B/E group, from symptoms and exacerbations (GOLD 2023 onwards) */
export type AbcdGroup = 'A' | 'B' | 'E';

export interface FiredRule {
  id: string;
  system: string;
  description: string;
  stage: GoldStage;
}

export interface AdditionalFlag {
  id: string;
  category: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
}

export interface GradingResult {
  goldStatus: GoldStatus;
  /** null unless goldStatus is 'graded'. */
  goldStage: GoldStage | null;
  /** '' when there is no GOLD grade or the group is still open. */
  abcdGroup: AbcdGroup | '';
  /** Unanswered questions that hold back the grade or the group. */
  missingItems: string[];
  firedRules: FiredRule[];
  additionalFlags: AdditionalFlag[];
  timestamp: string;
}

// ──────────────────────────────────────────────
// Step configuration
// ──────────────────────────────────────────────

export interface StepConfig {
  number: number;
  title: string;
  shortTitle: string;
  section: keyof AssessmentData | 'allergies';
  isConditional?: boolean;
  shouldShow?: (data: AssessmentData) => boolean;
}

// ──────────────────────────────────────────────
// Core assessment data types (QRISK3 cardiovascular disease risk score)
//
// camelCase property names mirror the snake_case SQL columns in
// `sql/04_create_table_qrisk3_cardiovascular_disease_risk_score.sql`.
//
// The form records the QRISK3 inputs. It does not calculate a QRISK3 result.
// ──────────────────────────────────────────────

export type ClinicianRole = 'gp' | 'nurse' | 'pharmacist' | 'other' | '';
export type CareSetting = 'general-practice' | 'pharmacy' | 'nhs-health-check' | 'other' | '';
export type Sex = 'female' | 'male' | '';
export type Ethnicity =
  | 'white-or-not-stated'
  | 'indian'
  | 'pakistani'
  | 'bangladeshi'
  | 'other-asian'
  | 'black-caribbean'
  | 'black-african'
  | 'chinese'
  | 'other'
  | '';
export type SmokingStatus = 'non' | 'ex' | 'light' | 'moderate' | 'heavy' | '';
export type DiabetesStatus = 'none' | 'type1' | 'type2' | '';
export type CkdStage = 'none' | 'stage3' | 'stage4' | 'stage5' | '';
export type YesNo = 'yes' | 'no' | '';
/** Whether the record is ready for the QRISK3 calculator. */
export type InputStatus = 'incomplete' | 'complete' | 'not-eligible';
export type Priority = 'high' | 'medium' | 'low';

/** Step 1 — assessment context. */
export interface Context {
  clinicianName: string;
  clinicianRole: ClinicianRole;
  /** ISO-ish datetime-local string; '' when unset. */
  assessedAt: string;
  careSetting: CareSetting;
}

/** Step 2 — patient identification and demographics. */
export interface Identification {
  patientIdentifier: string;
  /** years; QRISK3 valid 25-84. */
  age: number | null;
  /** selects the sex-specific model. */
  sex: Sex;
  /** nine-category QRISK3 ethnicity. */
  ethnicity: Ethnicity;
  /** deprivation score; optional (cohort mean when null). */
  townsendScore: number | null;
  postcode: string;
}

/** Step 3 — eligibility (not model inputs; guard QRISK3 applicability). */
export interface Eligibility {
  hasEstablishedCvd: YesNo;
  hasFamilialHypercholesterolaemia: YesNo;
}

/** Step 4 — lifestyle. */
export interface Lifestyle {
  smokingStatus: SmokingStatus;
  /** kg/m^2. */
  bodyMassIndex: number | null;
}

/** Step 5 — cardiometabolic measurements. */
export interface Cardiometabolic {
  diabetesStatus: DiabetesStatus;
  /** total-cholesterol : HDL ratio. */
  cholesterolHdlRatio: number | null;
  /** mmHg. */
  systolicBloodPressure: number | null;
  /** mmHg (visit-to-visit variability). */
  systolicBloodPressureSd: number | null;
  onBloodPressureTreatment: YesNo;
}

/** Step 6 — comorbidity history. */
export interface Comorbidities {
  familyHistoryChd: YesNo;
  atrialFibrillation: YesNo;
  chronicKidneyDiseaseStage: CkdStage;
  migraine: YesNo;
  rheumatoidArthritis: YesNo;
  systemicLupusErythematosus: YesNo;
  severeMentalIllness: YesNo;
  /** men only; ignored for the female model. */
  erectileDysfunction: YesNo;
}

/** Step 7 — medication. */
export interface Medication {
  onAtypicalAntipsychotics: YesNo;
  onCorticosteroids: YesNo;
}

/** Step 8 — clinician free-text note. */
export interface Note {
  clinicalNote: string;
}

/** The full QRISK3 assessment data model. */
export interface AssessmentData {
  context: Context;
  identification: Identification;
  eligibility: Eligibility;
  lifestyle: Lifestyle;
  cardiometabolic: Cardiometabolic;
  comorbidities: Comorbidities;
  medication: Medication;
  note: Note;
}

// ──────────────────────────────────────────────
// Grading types
// ──────────────────────────────────────────────

/** One QRISK3 input as recorded; `value` is '' when unanswered. */
export interface RecordedInput {
  id: string;
  factor: string;
  value: string;
}

export interface FlaggedIssue {
  id: string;
  category: string;
  priority: Priority;
  description: string;
  suggestedAction: string;
}

/** The full grading result for one assessment. */
export interface GradingResult {
  /** Always withheld: this form does not calculate QRISK3. */
  tenYearRiskPercent: null;
  riskBand: '';
  heartAge: null;
  linearPredictor: null;
  inputStatus: InputStatus;
  /** Why QRISK3 is not valid for the patient, in words. */
  eligibilityReasons: string[];
  missingItems: string[];
  inputs: RecordedInput[];
  flaggedIssues: FlaggedIssue[];
  timestamp: string;
}

// ──────────────────────────────────────────────
// Step configuration
// ──────────────────────────────────────────────

export interface StepConfig {
  number: number;
  title: string;
  shortTitle: string;
  section: keyof AssessmentData;
}

// The FP92A application as both front-ends hold it: one key per question, the
// same names in the HTML wizard and here. '' is an unanswered question.

export type YesNo = 'yes' | 'no' | '';

/** The ten conditions that qualify for a medical exemption certificate. */
export type EligibleConditionCode =
  | 'permanent-fistula'
  | 'hypoadrenalism'
  | 'diabetes-insipidus-or-hypopituitarism'
  | 'diabetes-mellitus-not-diet-only'
  | 'hypoparathyroidism'
  | 'myasthenia-gravis'
  | 'myxoedema'
  | 'epilepsy-on-anticonvulsant'
  | 'continuing-physical-disability'
  | 'cancer-or-effects';

export type DiabetesTreatmentMode =
  'insulin' | 'oral-hypoglycaemic' | 'insulin-and-oral' | 'glp1-agonist' | 'diet-only' | '';

export type CancerTreatmentPhase =
  | 'active-treatment'
  | 'effects-of-cancer'
  | 'effects-of-treatment'
  | 'remission-with-ongoing-treatment'
  | 'palliative'
  | '';

export type PregnancyStatus = 'not-pregnant' | 'pregnant' | 'post-partum-within-12-months' | '';

/** '' is "Incomplete": the form does not yet say enough to decide. */
export type Outcome = 'eligible' | 'ineligible' | 'requires-clarification' | '';

export type RedirectTarget = 'FW8' | 'age-exemption' | '';

export interface Fp92aApplication {
  // Step 1: practitioner
  practitionerName: string;
  practitionerRole: string;
  registrationBody: string;
  registrationNumber: string;
  practiceName: string;
  practiceCode: string;
  practiceAddress: string;
  practicePostcode: string;
  practicePhone: string;
  completedDate: string;
  // Step 2: patient
  patientTitle: string;
  patientFamilyName: string;
  patientGivenName: string;
  patientBirthDate: string;
  patientSex: string;
  patientNhsNumber: string;
  patientAddress: string;
  patientPostcode: string;
  patientPhone: string;
  patientEmail: string;
  // Step 3: existing certificate
  applicationKind: 'new' | 'renewal' | 'replacement';
  previousCertificateNumber: string;
  previousCertificateExpiry: string;
  // Steps 4 and 5: other routes to free prescriptions
  fullTimeEducation: YesNo;
  pregnancyStatus: PregnancyStatus;
  // Step 6: conditions
  conditions: EligibleConditionCode[];
  // Step 7: detail of the conditions
  diagnosisDate: string;
  snomedCode: string;
  icd10Code: string;
  treatmentDetail: string;
  hypoadrenalismSubstitutionTherapy: YesNo;
  diabetesTreatmentMode: DiabetesTreatmentMode;
  myxoedemaThyroidReplacement: YesNo;
  continuousAnticonvulsantTherapy: YesNo;
  cancerSite: string;
  cancerTreatmentPhase: CancerTreatmentPhase;
  histologyConfirmed: 'yes' | 'no' | 'pending' | '';
  // Step 8: appliance and disability
  fistulaSite: string;
  applianceType: string;
  cannotLeaveHomeUnaided: YesNo;
  disabilityPermanent: YesNo;
  carerDetail: string;
  // Step 9: declaration
  practitionerDeclaration: string;
  recordsAccess: YesNo;
  signaturePresent: YesNo;
  signedDate: string;
}

export type RulePriority = 'high' | 'medium' | 'low';

export type RuleCategory =
  'eligible-condition' | 'disqualifying' | 'redirect' | 'completeness' | 'renewal';

export type FlagCategory =
  | 'completeness'
  | 'data-quality'
  | 'workflow'
  | 'education'
  | 'safeguarding'
  | 'pregnancy'
  | 'age-exemption';

export interface ValidationRule {
  id: string;
  category: RuleCategory;
  priority: RulePriority;
  message: string;
  evaluate: (data: Fp92aApplication) => boolean;
}

export interface FiredRule {
  id: string;
  category: RuleCategory;
  priority: RulePriority;
  message: string;
}

export interface AdditionalFlag {
  id: string;
  category: FlagCategory;
  message: string;
  priority: RulePriority;
}

export interface EligibilityResult {
  outcome: Outcome;
  /** Conditions that meet the published wording, with every detail it needs. */
  eligibleConditions: EligibleConditionCode[];
  /** Parts of the application that are still missing. */
  missingItems: string[];
  firedRules: FiredRule[];
  additionalFlags: AdditionalFlag[];
  validFrom: string;
  validUntil: string;
  redirectTo: RedirectTarget;
  ageYears: number | null;
}

export interface StepConfig {
  number: number;
  title: string;
  shortTitle: string;
}

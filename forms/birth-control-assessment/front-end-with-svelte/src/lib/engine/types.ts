// ──────────────────────────────────────────────
// Core assessment data types
// ──────────────────────────────────────────────

export type YesNo = 'yes' | 'no' | '';
export type Sex = 'female' | 'male' | 'other' | '';
export type SmokingStatus = 'current' | 'ex-smoker' | 'never' | '';
export type AlcoholConsumption = 'none' | 'within-guidelines' | 'above-guidelines' | '';

// UK MEC Category (1-4)
export type MECCategory = 1 | 2 | 3 | 4;

export interface Demographics {
  givenName: string;
  familyName: string;
  dateOfBirth: string;
  sex: Sex;
  weight: number | null;
  height: number | null;
  bmi: number | null;
}

export interface MenstrualHistory {
  menarcheAge: number | null;
  cycleRegularity: 'regular' | 'irregular' | 'absent' | '';
  cycleLengthDays: number | null;
  periodDurationDays: number | null;
  flowHeaviness: 'light' | 'moderate' | 'heavy' | '';
  intermenstrualBleeding: YesNo;
  postcoitalBleeding: YesNo;
  dysmenorrhoea: 'none' | 'mild' | 'moderate' | 'severe' | '';
  lastMenstrualPeriod: string;
  amenorrhoea: YesNo;
  amenorrhoeaDurationMonths: number | null;
}

export interface ContraceptiveHistory {
  previousContraception: YesNo;
  previousCOC: YesNo;
  cocDetails: string;
  previousPOP: YesNo;
  popDetails: string;
  previousImplant: YesNo;
  implantDetails: string;
  previousInjection: YesNo;
  injectionDetails: string;
  previousIUD: YesNo;
  iudDetails: string;
  previousIUS: YesNo;
  iusDetails: string;
  previousPatchRing: YesNo;
  patchRingDetails: string;
  previousBarrier: YesNo;
  reasonForChange: string;
  adverseEffects: string;
}

export interface MedicalHistory {
  migraine: YesNo;
  migraineWithAura: YesNo;
  migraineFrequency: 'rare' | 'monthly' | 'weekly' | '';
  breastCancer: 'current' | 'past-5-years' | 'past-over-5-years' | 'no' | '';
  cervicalCancer: YesNo;
  liverDisease: 'active-hepatitis' | 'cirrhosis' | 'liver-tumour' | 'no' | '';
  gallbladderDisease: YesNo;
  inflammatoryBowelDisease: YesNo;
  sle: YesNo;
  sleAntiphospholipid: YesNo;
  epilepsy: YesNo;
  diabetes: 'type-1' | 'type-2' | 'gestational' | 'no' | '';
  diabetesComplications: YesNo;
  sti: YesNo;
  stiDetails: string;
  pid: YesNo;
}

export interface CardiovascularRisk {
  hypertension: YesNo;
  systolicBP: number | null;
  diastolicBP: number | null;
  bpControlled: YesNo;
  ischaemicHeartDisease: YesNo;
  strokeHistory: YesNo;
  valvularHeartDisease: YesNo;
  valvularComplications: YesNo;
  hyperlipidaemia: YesNo;
  familyHistoryVTE: YesNo;
  familyHistoryCVD: YesNo;
  familyCVDDetails: string;
}

export interface ThromboembolismRisk {
  previousDVT: YesNo;
  dvtDetails: string;
  previousPE: YesNo;
  peDetails: string;
  knownThrombophilia: YesNo;
  thrombophiliaType:
    | 'factor-v-leiden'
    | 'prothrombin-mutation'
    | 'protein-c-deficiency'
    | 'protein-s-deficiency'
    | 'antithrombin-deficiency'
    | 'antiphospholipid'
    | 'other'
    | '';
  immobilityRisk: YesNo;
  immobilityDetails: string;
  recentMajorSurgery: YesNo;
  surgeryDetails: string;
  longHaulTravel: YesNo;
}

export interface CurrentMedications {
  enzymeInducingDrugs: YesNo;
  enzymeInducingDetails: string;
  anticoagulants: YesNo;
  anticoagulantDetails: string;
  antiepileptics: YesNo;
  antiepilepticDetails: string;
  antiretrovirals: YesNo;
  antiretroviralDetails: string;
  antibiotics: YesNo;
  antibioticDetails: string;
  ssriSnri: YesNo;
  ssriSnriDetails: string;
  herbalRemedies: YesNo;
  herbalDetails: string;
  otherMedications: string;
  drugAllergies: YesNo;
  drugAllergyDetails: string;
}

export interface LifestyleAssessment {
  smoking: SmokingStatus;
  cigarettesPerDay: number | null;
  ageOver35Smoker: YesNo;
  alcohol: AlcoholConsumption;
  alcoholUnitsPerWeek: number | null;
  recreationalDrugUse: YesNo;
  recreationalDrugDetails: string;
  exerciseFrequency: 'none' | 'occasional' | 'regular' | 'daily' | '';
  sexualActivity: YesNo;
  numberOfPartners: 'one' | 'multiple' | '';
}

export interface ContraceptivePreferences {
  preferredMethod:
    | 'coc'
    | 'pop'
    | 'implant'
    | 'injection'
    | 'iud'
    | 'ius'
    | 'patch'
    | 'ring'
    | 'barrier'
    | 'natural'
    | 'unsure'
    | '';
  hormonalAcceptable: YesNo;
  longActingAcceptable: YesNo;
  dailyPillAcceptable: YesNo;
  intrauterineAcceptable: YesNo;
  fertilityPlans: 'within-1-year' | '1-5-years' | 'no-plans' | 'completed-family' | '';
  breastfeeding: YesNo;
  postpartumWeeks: number | null;
  concerns: string;
}

export interface ClinicalRecommendation {
  clinicalNotes: string;
}

// ──────────────────────────────────────────────
// Full assessment data model
// ──────────────────────────────────────────────

export interface AssessmentData {
  demographics: Demographics;
  menstrualHistory: MenstrualHistory;
  contraceptiveHistory: ContraceptiveHistory;
  medicalHistory: MedicalHistory;
  cardiovascularRisk: CardiovascularRisk;
  thromboembolismRisk: ThromboembolismRisk;
  currentMedications: CurrentMedications;
  lifestyleAssessment: LifestyleAssessment;
  contraceptivePreferences: ContraceptivePreferences;
  clinicalRecommendation: ClinicalRecommendation;
}

// ──────────────────────────────────────────────
// MEC grading types
// ──────────────────────────────────────────────

/** Highest UK MEC category of any method; '' when it is withheld. */
export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical' | '';

/**
 * final: no unanswered question can raise the category.
 * at-least: an unanswered question could raise it.
 * incomplete: UK MEC 1 is withheld until the questions are answered.
 */
export type MECStatus = 'final' | 'at-least' | 'incomplete';

export interface FiredRule {
  id: string;
  category: string;
  description: string;
  mecCategory: MECCategory;
  affectedMethods: string[];
}

export interface AdditionalFlag {
  id: string;
  category: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
}

/** null: withheld. `coc` covers all combined hormonal contraception: pill, patch and ring. */
export interface MethodMEC {
  coc: MECCategory | null;
  pop: MECCategory | null;
  implant: MECCategory | null;
  injection: MECCategory | null;
  iud: MECCategory | null;
  ius: MECCategory | null;
}

export type MethodStatus = Record<keyof MethodMEC, MECStatus>;

export interface GradingResult {
  methodMEC: MethodMEC;
  methodStatus: MethodStatus;
  overallRisk: RiskLevel;
  /** The overall risk is the least it can be. */
  provisional: boolean;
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
  section: keyof AssessmentData;
}

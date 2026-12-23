// Type definitions for the Medical Information Form for Air Travel (MEDIF) engine.
//
// The assessment is one flat object. Its names match the HTML form and, in
// snake_case, the SQL columns, so both front ends grade the same state.

export type YesNo = 'yes' | 'no' | '';
export type FitnessBand = 'fit' | 'fit-with-conditions' | 'requires-review' | 'unfit-to-fly';
export type FlagPriority = 'low' | 'medium' | 'high';

/** '' = unanswered text or choice; null = unanswered number or date (ISO yyyy-mm-dd). */
export interface MedifAssessment {
  submitterName: string;
  submitterRole: 'passenger' | 'agent' | 'clinician' | 'family-member' | '';
  submitterEmail: string;
  submitterPhone: string;
  submitterOrganisation: string;
  airlineBookingReference: string;
  passengerName: string;
  passengerDateOfBirth: string;
  passengerSex: 'male' | 'female' | 'other' | '';
  passengerNationality: string;
  passengerPassportNumber: string;
  passengerNationalHealthId: string;
  passengerAddress: string;
  emergencyContact: string;
  airlineIataCode: string;
  airlineName: string;
  outboundFlightNumber: string;
  outboundDate: string | null;
  outboundOriginIata: string;
  outboundDestinationIata: string;
  returnFlightNumber: string;
  returnDate: string | null;
  cabinClass: 'economy' | 'premium-economy' | 'business' | 'first' | '';
  sectorDurationMinutes: number | null;
  transitAirportsIata: string;
  specialAssistanceCodes: string;
  reasonEquipment: YesNo;
  reasonRecentAcuteEvent: YesNo;
  reasonUnstableCondition: YesNo;
  reasonCommunicableDisease: YesNo;
  reasonPregnancy: YesNo;
  reasonMobilityEscort: YesNo;
  reasonPsychiatric: YesNo;
  physicianName: string;
  physicianSpecialty: string;
  physicianRegistrationNumber: string;
  physicianClinic: string;
  physicianEmail: string;
  physicianPhone: string;
  physicianAddress: string;
  primaryDiagnosis: string;
  icd10Codes: string;
  diagnosisDate: string | null;
  currentTreatment: string;
  lastAdmissionDate: string | null;
  lastDischargeDate: string | null;
  lastSpecialistReviewDate: string | null;
  restingSystolicBp: number | null;
  restingDiastolicBp: number | null;
  restingHeartRate: number | null;
  nyhaClass: 'I' | 'II' | 'III' | 'IV' | '';
  recentMiDate: string | null;
  recentStentDate: string | null;
  onAnticoagulant: YesNo;
  pacemakerOrIcd: YesNo;
  unstableAngina: YesNo;
  exerciseToleranceMetres: number | null;
  restingSpo2Percent: number | null;
  predictedInflightSpo2Percent: number | null;
  hypoxicChallengeResult: 'pass' | 'borderline' | 'fail' | 'not-performed' | '';
  recentPneumothoraxDate: string | null;
  asthmaSeverity: 'none' | 'mild-controlled' | 'moderate' | 'severe-uncontrolled' | '';
  copdSeverity: 'none' | 'mild' | 'moderate' | 'severe' | '';
  cpapOrBipapUse: 'none' | 'cpap' | 'bipap' | 'both' | '';
  recentPulmonaryEmbolismDate: string | null;
  lastSurgeryDate: string | null;
  lastSurgerySite: string;
  cabinGasRisk:
    | 'none'
    | 'intra-ocular-gas'
    | 'intra-cranial-gas'
    | 'intra-abdominal-gas'
    | 'plaster-cast'
    | 'pneumothorax'
    | 'other'
    | '';
  recentFractureCast: YesNo;
  recentDvtDate: string | null;
  scubaDivingWithin24h: YesNo;
  recentStrokeDate: string | null;
  isPregnant: YesNo;
  gestationWeeks: number | null;
  pregnancyType: 'singleton' | 'twins' | 'multiple' | '';
  pregnancyComplications: string;
  expectedDeliveryDate: string | null;
  obstetricianContact: string;
  communicableDiseaseStatus: 'none' | 'infectious' | 'convalescent' | 'cleared' | '';
  lastSymptomDate: string | null;
  isolationRequired: YesNo;
  vaccinationStatus: string;
  currentAntimicrobials: string;
  requiresSupplementalOxygen: YesNo;
  oxygenFlowRateLpm: number | null;
  oxygenDuration: 'continuous' | 'as-required' | 'on-exertion' | 'sleep-only' | '';
  requiresPoc: YesNo;
  pocMakeModel: string;
  pocBatteryHours: number | null;
  requiresStretcher: YesNo;
  requiresIncubator: YesNo;
  requiresIvPump: YesNo;
  requiresMedicalEscort: YesNo;
  requiresExtraSeat: YesNo;
  requiresAccessibleLavatory: YesNo;
  wheelchairType: 'none' | 'WCHR' | 'WCHS' | 'WCHC' | '';
  accompanyingCarer: YesNo;
  regularMedications: string;
  controlledDrugs: string;
  dangerousGoodsBatteryDeclaration: YesNo;
  sharpsInCabin: YesNo;
  refrigeratedMedication: YesNo;
  customsDocumentationAvailable: YesNo;
  haemoglobinGPerL: number | null;
  physicianDeclaration: 'fit' | 'fit-with-conditions' | 'unfit' | 'unable-to-determine' | '';
  physicianSignatureName: string;
  physicianSignatureDate: string | null;
  validUntilDate: string | null;
  additionalNotes: string;
}

export type RuleCategory =
  | 'cardiovascular'
  | 'respiratory'
  | 'recent-event'
  | 'gas-expansion'
  | 'pregnancy'
  | 'communicable'
  | 'haematology'
  | 'equipment'
  | 'composite';

export type FlagCategory =
  | 'cardiac-acute'
  | 'pulmonary-acute'
  | 'gas-expansion'
  | 'severe-anaemia'
  | 'severe-hypoxia'
  | 'late-pregnancy'
  | 'communicable'
  | 'high-flow-oxygen'
  | 'stretcher-required'
  | 'incubator-required'
  | 'battery-device'
  | 'psychiatric'
  | 'mobility'
  | 'other';

export interface FiredRule {
  id: string;
  category: RuleCategory;
  band: FitnessBand;
  description: string;
}

export interface SafetyFlag {
  id: string;
  category: FlagCategory;
  priority: FlagPriority;
  message: string;
  suggestedAction: string;
}

export interface GradingResult {
  /** '' while an unanswered question could still turn "fit" into something worse. */
  band: FitnessBand | '';
  /** True when a raised band is only the least it can be, because answers are missing. */
  provisional: boolean;
  missingItems: string[];
  firedRules: FiredRule[];
  safetyFlags: SafetyFlag[];
  deskRecommendation: string;
  /** Ten days after the physician signed; '' when the form is not signed. */
  validUntil: string;
}

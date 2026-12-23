/**
 * Type contract for the Medical Operation Note (operating-team-recorded
 * surgical procedure note).
 *
 * All field names use camelCase. Conventions:
 *   - Empty string '' for unanswered text / enum fields
 *   - null for unanswered numeric / date / time fields
 *
 * The grading engine entry point is `calculateOperationGrade(data)` in
 * composite-grader.ts. The algorithm is **max-grade** — the worst
 * finding sets the composite grade; Routine is the default.
 */

export type YesNo = 'yes' | 'no' | '';

export type CompositeRisk = 'routine' | 'complicated' | 'high-risk' | 'critical';
export type ClavienDindoGrade = '0' | 'I' | 'II' | 'IIIa' | 'IIIb' | 'IVa' | 'IVb' | 'V';
export type AsaPhysicalStatus = 1 | 2 | 3 | 4 | 5 | 6 | null;
export type BloodLossBand = 'minimal' | 'mild' | 'moderate' | 'severe' | 'massive';
export type FlagPriority = 'low' | 'medium' | 'high';

export interface OperationIdentification {
  hospital: string;
  theatreNumber: string;
  listType: 'elective' | 'cepod' | 'trauma' | 'obstetric' | 'day-case' | 'endoscopy' | '';
  caseStartTime: string | null;
  anaesthesiaStartTime: string | null;
  knifeToSkinTime: string | null;
  endOfSurgeryTime: string | null;
  caseEndTime: string | null;
  operationDate: string | null;
}

export interface PatientIdentification {
  nhsNumber: string;
  mrn: string;
  givenName: string;
  familyName: string;
  dateOfBirth: string | null;
  sex: 'male' | 'female' | 'intersex' | 'unknown' | '';
  weightKg: number | null;
  heightCm: number | null;
  allergiesSummary: string;
  consentStatus:
    | 'signed-form-1'
    | 'signed-form-2'
    | 'signed-form-3'
    | 'signed-form-4'
    | 'verbal-emergency'
    | 'not-required'
    | '';
  sideMarked: 'yes' | 'no' | 'na' | '';
  whoSignInCompleted: YesNo;
}

export interface SurgicalTeam {
  leadSurgeonName: string;
  leadSurgeonGmc: string;
  firstAssistant: string;
  secondAssistant: string;
  anaesthetistName: string;
  anaesthetistGmc: string;
  odp: string;
  scrubNurse: string;
  circulatingNurse: string;
  studentsPresent: string;
}

export interface DiagnosesAndProcedures {
  preOperativeDiagnosis: string;
  postOperativeDiagnosis: string;
  plannedProcedure: string;
  procedurePerformed: string;
  opcs4Codes: string;
  urgency: 'elective' | 'scheduled' | 'urgent' | 'immediate' | '';
  laterality: 'left' | 'right' | 'bilateral' | 'midline' | 'na' | '';
  indication: string;
}

export interface Anaesthesia {
  type: 'ga' | 'regional' | 'neuraxial' | 'sedation' | 'mac' | 'local' | '';
  airway: 'face-mask' | 'supraglottic' | 'ett' | 'awake-foi' | 'surgical-airway' | 'na' | '';
  inductionAgent: string;
  maintenanceAgent: string;
  neuromuscularBlockade: string;
  regionalBlockDetails: string;
  linesAndMonitoring: string;
  crystalloidMl: number | null;
  colloidMl: number | null;
  bloodMl: number | null;
  anaestheticEvent:
    | 'none'
    | 'failed-intubation'
    | 'awareness'
    | 'anaphylaxis'
    | 'malignant-hyperthermia'
    | 'sux-apnoea'
    | 'aspiration'
    | 'dental-injury'
    | 'hypotension'
    | 'other'
    | '';
}

export interface PositionPrepApproach {
  patientPosition:
    | 'supine'
    | 'prone'
    | 'lateral'
    | 'lithotomy'
    | 'jackknife'
    | 'beach-chair'
    | 'trendelenburg'
    | 'reverse-trendelenburg'
    | '';
  pressureAreaProtection: string;
  prepSolution: string;
  drapes: string;
  surgicalApproach:
    'open' | 'laparoscopic' | 'endoscopic' | 'arthroscopic' | 'robotic' | 'percutaneous' | '';
  incisionType: string;
  incisionLengthCm: number | null;
  tableTilt: string;
  tourniquetUsed: YesNo;
  tourniquetSite: string;
  tourniquetPressureMmHg: number | null;
  tourniquetTimeOn: string | null;
  tourniquetTimeOff: string | null;
}

export interface OperativeFindings {
  techniqueSteps: string;
  pathologyFound: string;
  anatomicalAnomalies: string;
  photographsTaken: YesNo;
  frozenSectionRequested: YesNo;
}

export interface MaterialsImplants {
  suturesUsed: string;
  staplesUsed: string;
  clipsUsed: string;
  meshUsed: YesNo;
  screwsUsed: string;
  platesUsed: string;
  prostheticJoint: YesNo;
  vascularGraft: YesNo;
  implantLot: string;
  implantSerial: string;
  implantBatch: string;
  implantExpiry: string | null;
  manufacturer: string;
  registrySubmitted: 'yes' | 'no' | 'na' | '';
}

export interface DrainsPacksSpecimens {
  drainsPlaced: YesNo;
  drainSite: string;
  drainOutputTargetMl: number | null;
  drainRemovalPlan: string;
  packsLeftInSitu: YesNo;
  packCount: number | null;
  packRemovalByDate: string | null;
  urinaryCatheter: YesNo;
  ngTube: YesNo;
  specimensSent: YesNo;
  specimenLabel: string;
  specimenContainer: string;
  specimenFixative: string;
  specimenDestination: string;
  specimenUrgency: 'urgent' | 'routine' | '';
}

export interface SafetyCountsEbl {
  swabCountFirst: number | null;
  swabCountFinal: number | null;
  swabCountAgreed: YesNo;
  needleCountFirst: number | null;
  needleCountFinal: number | null;
  needleCountAgreed: YesNo;
  instrumentCountFirst: number | null;
  instrumentCountFinal: number | null;
  instrumentCountAgreed: YesNo;
  countDiscrepancyResolution: string;
  estimatedBloodLossMl: number | null;
  transfusionPrbcUnits: number | null;
  transfusionFfpUnits: number | null;
  transfusionPlateletsUnits: number | null;
  transfusionCryoUnits: number | null;
  massiveHaemorrhageProtocolActivated: YesNo;
  intraOpComplication: YesNo;
  complicationDescription: string;
  clavienDindoGrade: ClavienDindoGrade | '';
  neverEventFlagged: YesNo;
  neverEventType:
    | 'wrong-site'
    | 'wrong-side'
    | 'wrong-patient'
    | 'wrong-procedure'
    | 'wrong-implant'
    | 'retained-item'
    | '';
  retainedItemSuspected: YesNo;
  conversionToOpen: 'yes' | 'no' | 'na' | '';
  intraOpArrest: YesNo;
  equipmentProblem: YesNo;
  sterilityBreach: YesNo;
}

export interface PostOperativePlan {
  recoveryDestination: 'day-case' | 'ward' | 'pacu' | 'enhanced-care' | 'hdu' | 'icu' | '';
  preOpPlannedDestination: 'day-case' | 'ward' | 'pacu' | 'enhanced-care' | 'hdu' | 'icu' | '';
  monitoringFrequency: string;
  ivFluidsPlan: string;
  analgesiaPlan: string;
  antibioticsPlan: string;
  vteProphylaxisPlan: string;
  dietPlan: string;
  mobilisationPlan: string;
  woundCarePlan: string;
  drainRemovalPlan: string;
  followUpPlan: string;
  specialInstructions: string;
  whoSignOutCompleted: YesNo;
  debriefCompleted: YesNo;
}

export interface SignOff {
  asaPhysicalStatus: AsaPhysicalStatus;
  surgeonOverrideGrade: CompositeRisk | '';
  surgeonOverrideReason: string;
  finalAttestation: string;
  electronicSignature: string;
  dictationTimestamp: string | null;
}

export interface OperationNote {
  operation: OperationIdentification;
  patient: PatientIdentification;
  team: SurgicalTeam;
  diagnoses: DiagnosesAndProcedures;
  anaesthesia: Anaesthesia;
  approach: PositionPrepApproach;
  findings: OperativeFindings;
  materials: MaterialsImplants;
  drains: DrainsPacksSpecimens;
  safety: SafetyCountsEbl;
  postOp: PostOperativePlan;
  summary: SignOff;
}

export interface FiredRule {
  ruleId: string;
  instrument:
    | 'blood-loss'
    | 'transfusion'
    | 'clavien-dindo'
    | 'counts'
    | 'never-event'
    | 'anaesthetic-event'
    | 'conversion'
    | 'asa'
    | 'composite';
  /** The grade in the instrument's own terms. */
  grade: string;
  /** The composite band this rule drives. */
  band: CompositeRisk;
  category: string;
  description: string;
}

export type AdditionalFlagCategory =
  | 'incorrect-count'
  | 'retained-foreign-body'
  | 'never-event'
  | 'unplanned-icu-admission'
  | 'massive-haemorrhage'
  | 'massive-transfusion'
  | 'conversion-to-open'
  | 'intra-operative-arrest'
  | 'anaesthetic-incident'
  | 'implant-registry-pending'
  | 'specimen-labelling-issue'
  | 'equipment-problem'
  | 'documentation-gap';

export interface AdditionalFlag {
  flagId: string;
  category: AdditionalFlagCategory;
  priority: FlagPriority;
  description: string;
  suggestedAction: string;
}

export interface GradingResult {
  /** The surgeon's override when there is one, otherwise the computed band. */
  compositeRisk: CompositeRisk | '';
  /** '' while an unanswered question could still raise "routine". */
  computedCompositeRisk: CompositeRisk | '';
  /** True when the computed band is only the least it can be. */
  provisional: boolean;
  missingItems: string[];
  surgeonOverride: CompositeRisk | null;
  surgeonOverrideReason: string;
  clavienDindoGrade: ClavienDindoGrade | '';
  asaPhysicalStatus: AsaPhysicalStatus;
  bloodLossBand: BloodLossBand | '';
  estimatedBloodLossMl: number | null;
  countsAgreed: YesNo;
  firedRules: FiredRule[];
  additionalFlags: AdditionalFlag[];
}

import type {
  OperationNote,
  CompositeRisk,
  ClavienDindoGrade,
  BloodLossBand,
  YesNo
} from '#lib/engine/types.js';
import { calculateOperationGrade } from '#lib/engine/composite-grader.js';
import { createDefaultOperationNote } from '#lib/state.svelte.js';

/** A sample operation note: an identifier plus the full data the engine grades. */
export interface SampleOperationNote {
  id: string;
  patientName: string;
  operationDate: string;
  data: OperationNote;
}

/** A row in the clinician dashboard, derived by running the shared engine. */
export interface DashboardRow {
  id: string;
  patientName: string;
  hospital: string;
  surgeon: string;
  procedure: string;
  urgency: string;
  /** '' when questions that can raise the risk are unanswered. */
  compositeRisk: CompositeRisk | '';
  clavienDindoGrade: ClavienDindoGrade | '';
  bloodLossBand: BloodLossBand | '';
  estimatedBloodLossMl: number | null;
  countsAgreed: YesNo;
  neverEventFlagged: boolean;
  recoveryDestination: string;
  flagCount: number;
  signed: boolean;
}

/** Lead surgeon name, or em-dash. */
function leadSurgeon(d: OperationNote): string {
  return d.team.leadSurgeonName || '—';
}

/** Uneventful answers to every scored question; each sample then changes some. */
function answerScoredQuestions(d: OperationNote): void {
  Object.assign(d.anaesthesia, { anaestheticEvent: 'none' });
  Object.assign(d.safety, {
    transfusionPrbcUnits: 0,
    massiveHaemorrhageProtocolActivated: 'no',
    intraOpComplication: 'no',
    neverEventFlagged: 'no',
    retainedItemSuspected: 'no',
    conversionToOpen: 'no',
    intraOpArrest: 'no'
  });
  Object.assign(d.postOp, { preOpPlannedDestination: 'ward', recoveryDestination: 'ward' });
  d.summary.asaPhysicalStatus = 2;
}

/** Routine: clean elective laparoscopic case, all counts agreed, low EBL. */
function routine(): OperationNote {
  const d = createDefaultOperationNote();
  answerScoredQuestions(d);
  d.operation = {
    ...d.operation,
    hospital: 'Royal United Hospital Bath',
    theatreNumber: 'OR-3',
    listType: 'elective',
    operationDate: '2026-06-10',
    knifeToSkinTime: '09:15',
    endOfSurgeryTime: '10:05'
  };
  d.patient = {
    ...d.patient,
    givenName: 'John',
    familyName: 'Smith',
    dateOfBirth: '1968-04-12',
    sex: 'male',
    nhsNumber: '943 476 5919'
  };
  d.team = { ...d.team, leadSurgeonName: 'Miss R Adeyemi', leadSurgeonGmc: '7012345' };
  d.diagnoses = {
    ...d.diagnoses,
    preOperativeDiagnosis: 'Symptomatic cholelithiasis',
    postOperativeDiagnosis: 'Symptomatic cholelithiasis',
    plannedProcedure: 'Laparoscopic cholecystectomy',
    procedurePerformed: 'Laparoscopic cholecystectomy',
    opcs4Codes: 'J18.3',
    urgency: 'elective',
    laterality: 'na'
  };
  d.anaesthesia = { ...d.anaesthesia, type: 'ga', airway: 'ett' };
  d.safety = {
    ...d.safety,
    swabCountFirst: 12,
    swabCountFinal: 12,
    swabCountAgreed: 'yes',
    needleCountFirst: 4,
    needleCountFinal: 4,
    needleCountAgreed: 'yes',
    instrumentCountFirst: 30,
    instrumentCountFinal: 30,
    instrumentCountAgreed: 'yes',
    estimatedBloodLossMl: 50,
    clavienDindoGrade: '0'
  };
  d.postOp = {
    ...d.postOp,
    recoveryDestination: 'ward',
    whoSignOutCompleted: 'yes'
  };
  d.summary = {
    ...d.summary,
    asaPhysicalStatus: 2,
    electronicSignature: 'R Adeyemi',
    dictationTimestamp: '2026-06-10T10:20'
  };
  return d;
}

/** Complicated: Clavien–Dindo II and ASA III. */
function complicated(): OperationNote {
  const d = createDefaultOperationNote();
  answerScoredQuestions(d);
  d.operation = {
    ...d.operation,
    hospital: 'Manchester Royal Infirmary',
    theatreNumber: 'OR-7',
    listType: 'cepod',
    operationDate: '2026-06-12',
    knifeToSkinTime: '14:00',
    endOfSurgeryTime: '16:30'
  };
  d.patient = {
    ...d.patient,
    givenName: 'Priya',
    familyName: 'Patel',
    dateOfBirth: '1959-09-30',
    sex: 'female',
    nhsNumber: '684 328 7411'
  };
  d.team = { ...d.team, leadSurgeonName: 'Mr A Khan', leadSurgeonGmc: '6534210' };
  d.diagnoses = {
    ...d.diagnoses,
    preOperativeDiagnosis: 'Acute appendicitis',
    postOperativeDiagnosis: 'Perforated appendicitis with localised peritonitis',
    plannedProcedure: 'Laparoscopic appendicectomy',
    procedurePerformed: 'Laparoscopic appendicectomy and washout',
    opcs4Codes: 'H01.1',
    urgency: 'urgent',
    laterality: 'right'
  };
  d.anaesthesia = { ...d.anaesthesia, type: 'ga', airway: 'ett' };
  d.safety = {
    ...d.safety,
    swabCountFirst: 18,
    swabCountFinal: 18,
    swabCountAgreed: 'yes',
    needleCountFirst: 6,
    needleCountFinal: 6,
    needleCountAgreed: 'yes',
    instrumentCountFirst: 35,
    instrumentCountFinal: 35,
    instrumentCountAgreed: 'yes',
    estimatedBloodLossMl: 400,
    clavienDindoGrade: 'II',
    intraOpComplication: 'yes',
    complicationDescription: 'Hypotension after induction treated with vasopressor'
  };
  d.postOp = {
    ...d.postOp,
    recoveryDestination: 'ward',
    whoSignOutCompleted: 'yes'
  };
  d.summary = {
    ...d.summary,
    asaPhysicalStatus: 3,
    electronicSignature: 'A Khan',
    dictationTimestamp: '2026-06-12T16:45'
  };
  return d;
}

/** High-risk: massive haemorrhage, ≥ 4 PRBC, ASA IV, unplanned ICU. */
function highRisk(): OperationNote {
  const d = createDefaultOperationNote();
  answerScoredQuestions(d);
  d.operation = {
    ...d.operation,
    hospital: "St George's Hospital London",
    theatreNumber: 'OR-1',
    listType: 'trauma',
    operationDate: '2026-06-15',
    knifeToSkinTime: '02:10',
    endOfSurgeryTime: '06:40'
  };
  d.patient = {
    ...d.patient,
    givenName: 'Margaret',
    familyName: 'Jones',
    dateOfBirth: '1948-01-22',
    sex: 'female',
    nhsNumber: '500 264 7813'
  };
  d.team = { ...d.team, leadSurgeonName: 'Miss L Okonkwo', leadSurgeonGmc: '7188902' };
  d.diagnoses = {
    ...d.diagnoses,
    preOperativeDiagnosis: 'Ruptured abdominal aortic aneurysm',
    postOperativeDiagnosis: 'Ruptured abdominal aortic aneurysm',
    plannedProcedure: 'Open AAA repair',
    procedurePerformed: 'Open repair of ruptured abdominal aortic aneurysm with tube graft',
    opcs4Codes: 'L19.4',
    urgency: 'immediate',
    laterality: 'midline'
  };
  d.anaesthesia = { ...d.anaesthesia, type: 'ga', airway: 'ett', bloodMl: 2000 };
  d.materials = {
    ...d.materials,
    vascularGraft: 'yes',
    registrySubmitted: 'no'
  };
  d.safety = {
    ...d.safety,
    swabCountFirst: 40,
    swabCountFinal: 40,
    swabCountAgreed: 'yes',
    needleCountFirst: 12,
    needleCountFinal: 12,
    needleCountAgreed: 'yes',
    instrumentCountFirst: 60,
    instrumentCountFinal: 60,
    instrumentCountAgreed: 'yes',
    estimatedBloodLossMl: 2800,
    transfusionPrbcUnits: 6,
    transfusionFfpUnits: 4,
    transfusionPlateletsUnits: 1,
    massiveHaemorrhageProtocolActivated: 'yes',
    clavienDindoGrade: 'II'
  };
  d.postOp = {
    ...d.postOp,
    recoveryDestination: 'icu',
    preOpPlannedDestination: 'ward',
    whoSignOutCompleted: 'yes'
  };
  d.summary = {
    ...d.summary,
    asaPhysicalStatus: 4,
    electronicSignature: 'L Okonkwo',
    dictationTimestamp: '2026-06-15T07:00'
  };
  return d;
}

/** Critical: retained foreign body never-event, count discrepancy, arrest. */
function critical(): OperationNote {
  const d = createDefaultOperationNote();
  answerScoredQuestions(d);
  d.operation = {
    ...d.operation,
    hospital: 'Leeds General Infirmary',
    theatreNumber: 'OR-5',
    listType: 'cepod',
    operationDate: '2026-06-18',
    knifeToSkinTime: '20:30',
    endOfSurgeryTime: '00:15'
  };
  d.patient = {
    ...d.patient,
    givenName: 'David',
    familyName: 'Williams',
    dateOfBirth: '1955-11-03',
    sex: 'male',
    nhsNumber: '485 777 3456'
  };
  d.team = { ...d.team, leadSurgeonName: 'Mr P Sharma', leadSurgeonGmc: '6901233' };
  d.diagnoses = {
    ...d.diagnoses,
    preOperativeDiagnosis: 'Generalised faecal peritonitis',
    postOperativeDiagnosis: 'Perforated sigmoid diverticulitis',
    plannedProcedure: 'Hartmann procedure',
    procedurePerformed: 'Hartmann procedure with end colostomy',
    opcs4Codes: 'H33.5',
    urgency: 'immediate',
    laterality: 'na'
  };
  d.anaesthesia = {
    ...d.anaesthesia,
    type: 'ga',
    airway: 'ett',
    anaestheticEvent: 'failed-intubation'
  };
  d.safety = {
    ...d.safety,
    swabCountFirst: 25,
    swabCountFinal: 24,
    swabCountAgreed: 'no',
    needleCountFirst: 8,
    needleCountFinal: 8,
    needleCountAgreed: 'yes',
    instrumentCountFirst: 45,
    instrumentCountFinal: 45,
    instrumentCountAgreed: 'yes',
    countDiscrepancyResolution: 'X-ray pending',
    estimatedBloodLossMl: 1200,
    transfusionPrbcUnits: 2,
    clavienDindoGrade: 'IVa',
    intraOpComplication: 'yes',
    complicationDescription: 'Intra-operative cardiac arrest, ROSC after 4 minutes',
    retainedItemSuspected: 'yes',
    intraOpArrest: 'yes'
  };
  d.postOp = {
    ...d.postOp,
    recoveryDestination: 'icu',
    preOpPlannedDestination: 'ward',
    whoSignOutCompleted: 'no'
  };
  d.summary = {
    ...d.summary,
    asaPhysicalStatus: 5,
    electronicSignature: ''
  };
  return d;
}

/** The sample operation notes, keyed by stable id (used to seed the wizard). */
export const sampleOperationNotes: SampleOperationNote[] = [
  { id: 'ON-2026-0001', patientName: 'Smith, John', operationDate: '2026-06-10', data: routine() },
  {
    id: 'ON-2026-0002',
    patientName: 'Patel, Priya',
    operationDate: '2026-06-12',
    data: complicated()
  },
  {
    id: 'ON-2026-0003',
    patientName: 'Jones, Margaret',
    operationDate: '2026-06-15',
    data: highRisk()
  },
  {
    id: 'ON-2026-0004',
    patientName: 'Williams, David',
    operationDate: '2026-06-18',
    data: critical()
  }
];

/** Dashboard rows derived by running the shared engine over each sample. */
export const sampleOperationNoteRows: DashboardRow[] = sampleOperationNotes.map((s) => {
  const g = calculateOperationGrade(s.data);
  const d = s.data;
  return {
    id: s.id,
    patientName: s.patientName,
    hospital: d.operation.hospital,
    surgeon: leadSurgeon(d),
    procedure: `${d.diagnoses.procedurePerformed}${d.diagnoses.opcs4Codes ? ` (${d.diagnoses.opcs4Codes})` : ''}`,
    urgency: d.diagnoses.urgency,
    compositeRisk: g.compositeRisk,
    clavienDindoGrade: g.clavienDindoGrade,
    bloodLossBand: g.bloodLossBand,
    estimatedBloodLossMl: d.safety.estimatedBloodLossMl,
    countsAgreed: g.countsAgreed,
    neverEventFlagged: g.additionalFlags.some(
      (f) => f.category === 'never-event' || f.category === 'retained-foreign-body'
    ),
    recoveryDestination: d.postOp.recoveryDestination,
    flagCount: g.additionalFlags.length,
    signed: d.summary.electronicSignature.trim() !== ''
  };
});

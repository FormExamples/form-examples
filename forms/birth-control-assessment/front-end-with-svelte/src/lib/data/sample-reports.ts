import type { AssessmentData, MECStatus, MethodMEC, RiskLevel } from '#lib/engine/types.js';
import { calculateMECGrade } from '#lib/engine/mec-grader.js';
import { createDefaultAssessment } from '#lib/stores/assessment.svelte.js';

/** A sample assessment: an identifier and the full data the engine grades. */
export interface SampleAssessment {
  id: string;
  patientName: string;
  assessedDate: string;
  data: AssessmentData;
}

/** A row in the clinician dashboard, derived by running the shared engine. */
export interface DashboardRow {
  id: string;
  patientName: string;
  assessedDate: string;
  /** All combined hormonal contraception: pill, patch and ring. */
  chcMEC: MethodMEC['coc'];
  chcStatus: MECStatus;
  popMEC: MethodMEC['pop'];
  popStatus: MECStatus;
  riskLevel: RiskLevel;
  provisional: boolean;
  vteFlag: boolean;
  smokerFlag: boolean;
  flagCount: number;
}

/** An assessment that answers "no" to every question UK MEC asks about. */
function noConditions(): AssessmentData {
  const d = createDefaultAssessment();
  Object.assign(d.menstrualHistory, {
    cycleRegularity: 'regular',
    flowHeaviness: 'moderate',
    intermenstrualBleeding: 'no',
    postcoitalBleeding: 'no',
    dysmenorrhoea: 'none'
  });
  Object.assign(d.medicalHistory, {
    migraine: 'no',
    breastCancer: 'no',
    cervicalCancer: 'no',
    liverDisease: 'no',
    gallbladderDisease: 'no',
    inflammatoryBowelDisease: 'no',
    sle: 'no',
    epilepsy: 'no',
    diabetes: 'no',
    sti: 'no',
    pid: 'no'
  });
  Object.assign(d.cardiovascularRisk, {
    hypertension: 'no',
    systolicBP: 118,
    diastolicBP: 74,
    ischaemicHeartDisease: 'no',
    strokeHistory: 'no',
    valvularHeartDisease: 'no',
    hyperlipidaemia: 'no',
    familyHistoryVTE: 'no',
    familyHistoryCVD: 'no'
  });
  Object.assign(d.thromboembolismRisk, {
    previousDVT: 'no',
    previousPE: 'no',
    knownThrombophilia: 'no',
    immobilityRisk: 'no',
    recentMajorSurgery: 'no',
    longHaulTravel: 'no'
  });
  d.contraceptivePreferences.breastfeeding = 'no';
  return d;
}

/** A low-risk assessment: young, healthy, no contraindications (UK MEC 1). */
function lowRisk(): AssessmentData {
  const d = noConditions();
  d.demographics = {
    ...d.demographics,
    givenName: 'Emily',
    familyName: 'Clarke',
    dateOfBirth: '2000-03-14',
    sex: 'female',
    weight: 62,
    height: 168,
    bmi: 22.0
  };
  d.menstrualHistory = {
    ...d.menstrualHistory,
    cycleRegularity: 'regular',
    cycleLengthDays: 28,
    flowHeaviness: 'moderate'
  };
  d.lifestyleAssessment = {
    ...d.lifestyleAssessment,
    smoking: 'never',
    alcohol: 'within-guidelines',
    exerciseFrequency: 'regular',
    sexualActivity: 'yes',
    numberOfPartners: 'one'
  };
  d.contraceptivePreferences = {
    ...d.contraceptivePreferences,
    preferredMethod: 'coc',
    hormonalAcceptable: 'yes',
    dailyPillAcceptable: 'yes',
    fertilityPlans: 'no-plans'
  };
  return d;
}

/** Three CHC cautions, and two cardiovascular risk factors together (UK MEC 3 for CHC). */
function severalRiskFactors(): AssessmentData {
  const d = noConditions();
  d.demographics = {
    ...d.demographics,
    givenName: 'Sofia',
    familyName: 'Martins',
    dateOfBirth: '1995-07-22',
    sex: 'female',
    weight: 88,
    height: 165,
    bmi: 32.3
  };
  d.menstrualHistory = {
    ...d.menstrualHistory,
    cycleRegularity: 'irregular',
    cycleLengthDays: 35,
    flowHeaviness: 'heavy'
  };
  d.medicalHistory = {
    ...d.medicalHistory,
    migraine: 'yes',
    migraineWithAura: 'no',
    migraineFrequency: 'monthly',
    breastCancer: 'no',
    liverDisease: 'no',
    diabetes: 'no'
  };
  d.lifestyleAssessment = {
    ...d.lifestyleAssessment,
    smoking: 'current',
    cigarettesPerDay: 8,
    alcohol: 'within-guidelines',
    exerciseFrequency: 'occasional',
    sexualActivity: 'yes',
    numberOfPartners: 'one'
  };
  d.contraceptivePreferences = {
    ...d.contraceptivePreferences,
    preferredMethod: 'coc',
    hormonalAcceptable: 'yes',
    dailyPillAcceptable: 'yes',
    fertilityPlans: '1-5-years'
  };
  return d;
}

/** A high-risk assessment: family history of VTE, moderate hypertension (UK MEC 3 for CHC). */
function highRisk(): AssessmentData {
  const d = noConditions();
  d.demographics = {
    ...d.demographics,
    givenName: 'Rachel',
    familyName: 'Okafor',
    dateOfBirth: '1985-11-09',
    sex: 'female',
    weight: 96,
    height: 162,
    bmi: 36.6
  };
  d.menstrualHistory = {
    ...d.menstrualHistory,
    cycleRegularity: 'regular',
    cycleLengthDays: 30,
    flowHeaviness: 'heavy'
  };
  d.cardiovascularRisk = {
    ...d.cardiovascularRisk,
    hypertension: 'yes',
    systolicBP: 148,
    diastolicBP: 94,
    bpControlled: 'no',
    familyHistoryVTE: 'yes',
    familyHistoryCVD: 'yes',
    familyCVDDetails: 'Mother DVT age 48'
  };
  d.currentMedications = {
    ...d.currentMedications,
    enzymeInducingDrugs: 'yes',
    enzymeInducingDetails: 'Carbamazepine for epilepsy'
  };
  d.medicalHistory = {
    ...d.medicalHistory,
    epilepsy: 'yes',
    breastCancer: 'no',
    liverDisease: 'no',
    diabetes: 'no'
  };
  d.lifestyleAssessment = {
    ...d.lifestyleAssessment,
    smoking: 'ex-smoker',
    alcohol: 'within-guidelines',
    exerciseFrequency: 'occasional',
    sexualActivity: 'yes',
    numberOfPartners: 'one'
  };
  d.contraceptivePreferences = {
    ...d.contraceptivePreferences,
    preferredMethod: 'ius',
    hormonalAcceptable: 'yes',
    longActingAcceptable: 'yes',
    intrauterineAcceptable: 'yes',
    fertilityPlans: 'completed-family'
  };
  return d;
}

/** A critical assessment: migraine with aura and previous DVT (UK MEC 4 for CHC). */
function critical(): AssessmentData {
  const d = noConditions();
  d.demographics = {
    ...d.demographics,
    givenName: 'Hannah',
    familyName: 'Wright',
    dateOfBirth: '1979-02-18',
    sex: 'female',
    weight: 78,
    height: 160,
    bmi: 30.5
  };
  d.menstrualHistory = {
    ...d.menstrualHistory,
    cycleRegularity: 'regular',
    cycleLengthDays: 28,
    flowHeaviness: 'heavy',
    postcoitalBleeding: 'yes'
  };
  d.medicalHistory = {
    ...d.medicalHistory,
    migraine: 'yes',
    migraineWithAura: 'yes',
    migraineFrequency: 'weekly',
    breastCancer: 'no',
    liverDisease: 'no',
    diabetes: 'no'
  };
  d.thromboembolismRisk = {
    ...d.thromboembolismRisk,
    previousDVT: 'yes',
    dvtDetails: 'Left leg DVT 2019 post-surgery',
    knownThrombophilia: 'yes',
    thrombophiliaType: 'factor-v-leiden'
  };
  d.cardiovascularRisk = {
    ...d.cardiovascularRisk,
    hypertension: 'yes',
    systolicBP: 164,
    diastolicBP: 102,
    bpControlled: 'no'
  };
  d.lifestyleAssessment = {
    ...d.lifestyleAssessment,
    smoking: 'current',
    cigarettesPerDay: 20,
    ageOver35Smoker: 'yes',
    alcohol: 'above-guidelines',
    alcoholUnitsPerWeek: 18,
    exerciseFrequency: 'none',
    sexualActivity: 'yes',
    numberOfPartners: 'multiple'
  };
  d.contraceptivePreferences = {
    ...d.contraceptivePreferences,
    preferredMethod: 'unsure',
    hormonalAcceptable: 'no',
    longActingAcceptable: 'yes',
    intrauterineAcceptable: 'yes',
    fertilityPlans: 'completed-family'
  };
  return d;
}

/** An unfinished assessment: no medical history yet, so no category is final. */
function unfinished(): AssessmentData {
  const d = createDefaultAssessment();
  d.demographics = {
    ...d.demographics,
    givenName: 'Priya',
    familyName: 'Nair',
    dateOfBirth: '1998-09-02',
    sex: 'female',
    weight: 60,
    height: 164,
    bmi: 22.3
  };
  d.lifestyleAssessment.smoking = 'never';
  return d;
}

/** The sample assessments, keyed by stable id (used to seed the wizard). */
export const sampleAssessments: SampleAssessment[] = [
  { id: 'BC-2026-0001', patientName: 'Clarke, Emily', assessedDate: '2026-06-10', data: lowRisk() },
  {
    id: 'BC-2026-0002',
    patientName: 'Martins, Sofia',
    assessedDate: '2026-06-12',
    data: severalRiskFactors()
  },
  {
    id: 'BC-2026-0003',
    patientName: 'Okafor, Rachel',
    assessedDate: '2026-06-15',
    data: highRisk()
  },
  {
    id: 'BC-2026-0004',
    patientName: 'Wright, Hannah',
    assessedDate: '2026-06-18',
    data: critical()
  },
  {
    id: 'BC-2026-0005',
    patientName: 'Nair, Priya',
    assessedDate: '2026-06-20',
    data: unfinished()
  }
];

/** Dashboard rows derived by running the shared engine over each sample. */
export const sampleAssessmentRows: DashboardRow[] = sampleAssessments.map((s) => {
  const g = calculateMECGrade(s.data);
  return {
    id: s.id,
    patientName: s.patientName,
    assessedDate: s.assessedDate,
    chcMEC: g.methodMEC.coc,
    chcStatus: g.methodStatus.coc,
    popMEC: g.methodMEC.pop,
    popStatus: g.methodStatus.pop,
    riskLevel: g.overallRisk,
    provisional: g.provisional,
    vteFlag:
      s.data.thromboembolismRisk.previousDVT === 'yes' ||
      s.data.thromboembolismRisk.previousPE === 'yes' ||
      s.data.thromboembolismRisk.knownThrombophilia === 'yes',
    smokerFlag: s.data.lifestyleAssessment.smoking === 'current',
    flagCount: g.additionalFlags.length
  };
});

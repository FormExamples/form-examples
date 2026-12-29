import { describe, it, expect } from 'vitest';
import { calculateMECGrade } from './mec-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { mecRows } from './mec-rules';
import type { AssessmentData } from './types';
import { overallRiskLabel } from './utils';

function createHealthyPatient(): AssessmentData {
  return {
    demographics: {
      givenName: 'Jane',
      familyName: 'Smith',
      dateOfBirth: '1995-03-15',
      sex: 'female',
      weight: 65,
      height: 165,
      bmi: 23.9
    },
    menstrualHistory: {
      menarcheAge: 12,
      cycleRegularity: 'regular',
      cycleLengthDays: 28,
      periodDurationDays: 5,
      flowHeaviness: 'moderate',
      intermenstrualBleeding: 'no',
      postcoitalBleeding: 'no',
      dysmenorrhoea: 'mild',
      lastMenstrualPeriod: '2026-04-01',
      amenorrhoea: 'no',
      amenorrhoeaDurationMonths: null
    },
    contraceptiveHistory: {
      previousContraception: 'yes',
      previousCOC: 'yes',
      cocDetails: 'Microgynon 30',
      previousPOP: 'no',
      popDetails: '',
      previousImplant: 'no',
      implantDetails: '',
      previousInjection: 'no',
      injectionDetails: '',
      previousIUD: 'no',
      iudDetails: '',
      previousIUS: 'no',
      iusDetails: '',
      previousPatchRing: 'no',
      patchRingDetails: '',
      previousBarrier: 'yes',
      reasonForChange: 'Seeking long-acting method',
      adverseEffects: ''
    },
    medicalHistory: {
      migraine: 'no',
      migraineWithAura: '',
      migraineFrequency: '',
      breastCancer: 'no',
      cervicalCancer: 'no',
      liverDisease: 'no',
      gallbladderDisease: 'no',
      inflammatoryBowelDisease: 'no',
      sle: 'no',
      sleAntiphospholipid: '',
      epilepsy: 'no',
      diabetes: 'no',
      diabetesComplications: '',
      sti: 'no',
      stiDetails: '',
      pid: 'no'
    },
    cardiovascularRisk: {
      hypertension: 'no',
      systolicBP: 120,
      diastolicBP: 75,
      bpControlled: '',
      ischaemicHeartDisease: 'no',
      strokeHistory: 'no',
      valvularHeartDisease: 'no',
      valvularComplications: '',
      hyperlipidaemia: 'no',
      familyHistoryVTE: 'no',
      familyHistoryCVD: 'no',
      familyCVDDetails: ''
    },
    thromboembolismRisk: {
      previousDVT: 'no',
      dvtDetails: '',
      previousPE: 'no',
      peDetails: '',
      knownThrombophilia: 'no',
      thrombophiliaType: '',
      immobilityRisk: 'no',
      immobilityDetails: '',
      recentMajorSurgery: 'no',
      surgeryDetails: '',
      longHaulTravel: 'no'
    },
    currentMedications: {
      enzymeInducingDrugs: 'no',
      enzymeInducingDetails: '',
      anticoagulants: 'no',
      anticoagulantDetails: '',
      antiepileptics: 'no',
      antiepilepticDetails: '',
      antiretrovirals: 'no',
      antiretroviralDetails: '',
      antibiotics: 'no',
      antibioticDetails: '',
      ssriSnri: 'no',
      ssriSnriDetails: '',
      herbalRemedies: 'no',
      herbalDetails: '',
      otherMedications: '',
      drugAllergies: 'no',
      drugAllergyDetails: ''
    },
    lifestyleAssessment: {
      smoking: 'never',
      cigarettesPerDay: null,
      ageOver35Smoker: 'no',
      alcohol: 'none',
      alcoholUnitsPerWeek: null,
      recreationalDrugUse: 'no',
      recreationalDrugDetails: '',
      exerciseFrequency: 'regular',
      sexualActivity: 'yes',
      numberOfPartners: 'one'
    },
    contraceptivePreferences: {
      preferredMethod: 'unsure',
      hormonalAcceptable: 'yes',
      longActingAcceptable: 'yes',
      dailyPillAcceptable: 'yes',
      intrauterineAcceptable: 'yes',
      fertilityPlans: '1-5-years',
      breastfeeding: 'no',
      postpartumWeeks: null,
      concerns: ''
    },
    clinicalRecommendation: {
      clinicalNotes: ''
    }
  };
}

/** Categories in UKMEC column order: Cu-IUD, LNG-IUS, IMP, DMPA, POP, CHC. */
function columns(data: AssessmentData) {
  const { iud, ius, implant, injection, pop, coc } = calculateMECGrade(data).methodMEC;
  return [iud, ius, implant, injection, pop, coc];
}

describe('UKMEC 2016 (amended 2019) summary table', () => {
  // Copied by hand from the published table, each row in column order.
  it.each<[string, (d: AssessmentData) => void, number[]]>([
    [
      'breast cancer over 5 years ago',
      (d) => (d.medicalHistory.breastCancer = 'past-over-5-years'),
      [1, 3, 3, 3, 3, 3]
    ],
    [
      'breast cancer within 5 years',
      (d) => (d.medicalHistory.breastCancer = 'past-5-years'),
      [1, 3, 3, 3, 3, 3]
    ],
    [
      'controlled hypertension',
      (d) => (d.cardiovascularRisk.hypertension = 'yes'),
      [1, 1, 1, 2, 1, 3]
    ],
    [
      'blood pressure 150/85, hypertension not answered yes',
      (d) => (d.cardiovascularRisk.systolicBP = 150),
      [1, 1, 1, 1, 1, 3]
    ],
    ['diastolic 104', (d) => (d.cardiovascularRisk.diastolicBP = 104), [1, 1, 1, 2, 1, 4]],
    ['liver tumour', (d) => (d.medicalHistory.liverDisease = 'liver-tumour'), [1, 3, 3, 3, 3, 4]],
    ['severe cirrhosis', (d) => (d.medicalHistory.liverDisease = 'cirrhosis'), [1, 3, 3, 3, 3, 4]],
    [
      'ischaemic heart disease',
      (d) => (d.cardiovascularRisk.ischaemicHeartDisease = 'yes'),
      [1, 2, 2, 3, 2, 4]
    ],
    ['stroke', (d) => (d.cardiovascularRisk.strokeHistory = 'yes'), [1, 2, 2, 3, 2, 4]],
    ['previous PE', (d) => (d.thromboembolismRisk.previousPE = 'yes'), [1, 2, 2, 2, 2, 4]],
    [
      'thrombophilia',
      (d) => (d.thromboembolismRisk.knownThrombophilia = 'yes'),
      [1, 2, 2, 2, 2, 4]
    ],
    ['migraine without aura', (d) => (d.medicalHistory.migraine = 'yes'), [1, 2, 2, 2, 1, 2]],
    ['SLE', (d) => (d.medicalHistory.sle = 'yes'), [1, 2, 2, 2, 2, 2]],
    ['type 1 diabetes', (d) => (d.medicalHistory.diabetes = 'type-1'), [1, 2, 2, 2, 2, 2]],
    [
      'past gestational diabetes',
      (d) => (d.medicalHistory.diabetes = 'gestational'),
      [1, 1, 1, 1, 1, 1]
    ],
    [
      'inflammatory bowel disease',
      (d) => (d.medicalHistory.inflammatoryBowelDisease = 'yes'),
      [1, 1, 1, 1, 2, 2]
    ],
    [
      'gallbladder disease',
      (d) => (d.medicalHistory.gallbladderDisease = 'yes'),
      [1, 2, 2, 2, 2, 3]
    ],
    ['BMI 31', (d) => (d.demographics.weight = 84.4), [1, 1, 1, 1, 1, 2]]
  ])('%s', (_name, answer, expected) => {
    const data = createHealthyPatient();
    data.medicalHistory.migraineWithAura = 'no';
    data.medicalHistory.sleAntiphospholipid = 'no';
    data.medicalHistory.diabetesComplications = 'no';
    answer(data);
    expect(columns(data)).toEqual(expected);
  });

  it('uses the weeks after delivery whether or not the patient breastfeeds', () => {
    const data = createHealthyPatient();
    data.contraceptivePreferences.postpartumWeeks = 2;
    expect(columns(data)).toEqual([3, 3, 1, 2, 1, 4]);
    data.contraceptivePreferences.breastfeeding = 'yes';
    data.contraceptivePreferences.postpartumWeeks = 10;
    expect(columns(data)).toEqual([1, 1, 1, 1, 1, 2]);
  });
});

describe('Incomplete answers', () => {
  it('withholds MEC 1 while a question that could raise it is unanswered', () => {
    const data = createHealthyPatient();
    data.medicalHistory.breastCancer = '';
    const result = calculateMECGrade(data);
    expect(columns(data)).toEqual([1, null, null, null, null, null]);
    expect(result.overallRisk).toBe('');
    expect(overallRiskLabel(result)).toBe('Incomplete');
    expect(result.missingItems).toEqual(['Breast cancer']);
    expect(result.additionalFlags.map((f) => f.id)).toEqual(['FLAG-INCOMPLETE-001']);
  });

  it('shows a higher category as the least it can be', () => {
    const data = createHealthyPatient();
    data.demographics.weight = 100.7;
    data.cardiovascularRisk.strokeHistory = '';
    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(3);
    expect(result.methodStatus.coc).toBe('at-least');
    expect(overallRiskLabel(result)).toBe('At least High Risk');
  });

  it('asks how many cigarettes a smoker aged 35 or over has', () => {
    const data = createHealthyPatient();
    data.demographics.dateOfBirth = '1985-01-01';
    data.lifestyleAssessment.smoking = 'current';
    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(3);
    expect(result.missingItems).toEqual(['Cigarettes per day']);
  });

  it('gives no category to a blank assessment', () => {
    const blank = JSON.parse(
      JSON.stringify(createHealthyPatient(), (_key, value) =>
        typeof value === 'string' ? '' : typeof value === 'number' ? null : value
      )
    ) as AssessmentData;
    const result = calculateMECGrade(blank);
    expect(result.overallRisk).toBe('');
    expect(Object.values(result.methodMEC)).toEqual([null, null, null, null, null, null]);
    expect(result.firedRules).toEqual([]);
  });
});

describe('UK MEC Grading Engine', () => {
  it('returns low risk and MEC 1 for all methods for a healthy patient', () => {
    const data = createHealthyPatient();
    const result = calculateMECGrade(data);
    expect(result.overallRisk).toBe('low');
    expect(result.methodMEC.coc).toBe(1);
    expect(result.methodMEC.pop).toBe(1);
    expect(result.methodMEC.implant).toBe(1);
    expect(result.methodMEC.injection).toBe(1);
    expect(result.methodMEC.iud).toBe(1);
    expect(result.methodMEC.ius).toBe(1);
    expect(result.firedRules).toHaveLength(0);
  });

  it('returns MEC 4 for COC with previous DVT', () => {
    const data = createHealthyPatient();
    data.thromboembolismRisk.previousDVT = 'yes';
    data.thromboembolismRisk.dvtDetails = 'DVT right leg 2023';

    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(4);
    expect(result.methodMEC.pop).toBe(2);
    expect(result.overallRisk).toBe('critical');
  });

  it('returns MEC 4 for COC with migraine with aura', () => {
    const data = createHealthyPatient();
    data.medicalHistory.migraine = 'yes';
    data.medicalHistory.migraineWithAura = 'yes';

    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(4);
    expect(result.methodMEC.pop).toBe(2);
    expect(result.overallRisk).toBe('critical');
  });

  it('returns MEC 4 for COC with severe hypertension', () => {
    const data = createHealthyPatient();
    data.cardiovascularRisk.hypertension = 'yes';
    data.cardiovascularRisk.systolicBP = 170;
    data.cardiovascularRisk.diastolicBP = 105;

    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(4);
    expect(result.overallRisk).toBe('critical');
  });

  it('returns MEC 4 for all hormonal methods with current breast cancer', () => {
    const data = createHealthyPatient();
    data.medicalHistory.breastCancer = 'current';

    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(4);
    expect(result.methodMEC.pop).toBe(4);
    expect(result.methodMEC.implant).toBe(4);
    expect(result.methodMEC.injection).toBe(4);
    expect(result.methodMEC.ius).toBe(4);
    expect(result.methodMEC.iud).toBe(1); // Cu-IUD not hormonal
  });

  it('returns MEC 3 for COC with BMI >= 35', () => {
    const data = createHealthyPatient();
    data.demographics.weight = 100.7;

    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(3);
    expect(result.overallRisk).toBe('high');
  });

  it('returns MEC 4 for COC with age >= 35 and heavy smoking', () => {
    const data = createHealthyPatient();
    data.demographics.dateOfBirth = '1985-01-01';
    data.lifestyleAssessment.smoking = 'current';
    data.lifestyleAssessment.cigarettesPerDay = 20;

    const result = calculateMECGrade(data);
    expect(result.methodMEC.coc).toBe(4);
    expect(result.overallRisk).toBe('critical');
  });

  it('detects all rule IDs are unique', () => {
    const ids = Object.values(mecRows).map((r) => r.code);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
    // Rule IDs are "MEC-<code>-<category>" and are stored in 20 characters.
    expect(ids.every((id) => id.length <= 14)).toBe(true);
  });
});

describe('Birth Control Flagged Issues Detection', () => {
  it('returns no flags for healthy patient', () => {
    const data = createHealthyPatient();
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags previous DVT', () => {
    const data = createHealthyPatient();
    data.thromboembolismRisk.previousDVT = 'yes';
    data.thromboembolismRisk.dvtDetails = 'DVT right leg 2023';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-DVT-001')).toBe(true);
  });

  it('flags migraine with aura', () => {
    const data = createHealthyPatient();
    data.medicalHistory.migraine = 'yes';
    data.medicalHistory.migraineWithAura = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-MIGRAINE-001')).toBe(true);
  });

  it('flags current breast cancer', () => {
    const data = createHealthyPatient();
    data.medicalHistory.breastCancer = 'current';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-BRCA-001')).toBe(true);
  });

  it('flags severe hypertension', () => {
    const data = createHealthyPatient();
    data.cardiovascularRisk.systolicBP = 170;
    data.cardiovascularRisk.diastolicBP = 105;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-BP-001')).toBe(true);
  });

  it('flags enzyme-inducing drugs', () => {
    const data = createHealthyPatient();
    data.currentMedications.enzymeInducingDrugs = 'yes';
    data.currentMedications.enzymeInducingDetails = 'Carbamazepine';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-ENZYME-001')).toBe(true);
  });

  it('flags breastfeeding < 6 weeks', () => {
    const data = createHealthyPatient();
    data.contraceptivePreferences.breastfeeding = 'yes';
    data.contraceptivePreferences.postpartumWeeks = 3;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-BF-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createHealthyPatient();
    data.thromboembolismRisk.previousDVT = 'yes';
    data.currentMedications.enzymeInducingDrugs = 'yes';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});

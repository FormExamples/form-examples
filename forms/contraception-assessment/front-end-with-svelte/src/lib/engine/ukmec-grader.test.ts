import { describe, it, expect } from 'vitest';
import { evaluateUKMEC } from './ukmec-grader';
import { detectAdditionalFlags } from './flagged-issues';
import type { AssessmentData } from './types';
import { ukmecLabel } from './utils';

function createHealthyPatient(): AssessmentData {
  return {
    demographics: {
      givenName: 'Jane',
      familyName: 'Smith',
      dateOfBirth: '1995-06-15',
      sex: 'female'
    },
    reproductiveHistory: {
      gravida: 0,
      para: 0,
      lastDeliveryDate: '',
      breastfeeding: 'no',
      pregnancyIntention: ''
    },
    menstrualHistory: {
      cycleLength: 28,
      cycleDuration: 5,
      flowHeaviness: 'moderate',
      dysmenorrhea: 'none',
      lastMenstrualPeriod: '2026-02-20'
    },
    currentContraception: {
      currentMethod: 'none',
      durationOfUse: '',
      reasonForChange: '',
      sideEffects: ''
    },
    medicalHistory: {
      hypertension: 'no',
      migraineWithAura: 'no',
      dvtHistory: 'no',
      breastCancer: 'no',
      liverDisease: 'no',
      diabetes: 'no',
      epilepsy: 'no',
      hiv: 'no',
      stiHistory: 'no'
    },
    cardiovascularRisk: {
      bmi: 22,
      smoking: 'never',
      bloodPressureSystolic: 120,
      bloodPressureDiastolic: 80,
      familyHistoryCVD: 'no',
      lipidDisorders: 'no'
    },
    lifestyleFactors: {
      smokingStatus: 'never',
      alcoholUse: 'occasional',
      drugUse: 'none',
      occupation: 'Office worker',
      travelPlans: ''
    },
    preferencesPriorities: {
      preferredMethod: '',
      efficacyPriority: 'high',
      conveniencePriority: 'moderate',
      periodControlPriority: 'moderate',
      fertilityReturnPriority: 'high',
      hormoneFreePreference: 'no-preference'
    },
    breastCervicalScreening: {
      lastBreastScreening: '',
      lastCervicalScreening: '2025-01-15',
      hpvVaccination: 'completed'
    },
    familyPlanningGoals: {
      desireForChildren: 'yes-future',
      timeframe: '3-5-years',
      partnerInvolvement: 'involved'
    }
  };
}

const chcMethods = ['combined-oral', 'patch', 'vaginal-ring'];
const columnMethods = [
  'copper-iud',
  'lng-ius',
  'implant',
  'injectable',
  'progestogen-only-pill',
  'combined-oral'
];

/** Categories in UKMEC column order: Cu-IUD, LNG-IUS, IMP, DMPA, POP, CHC. */
function columns(data: AssessmentData) {
  const { ukmecResults } = evaluateUKMEC(data);
  return columnMethods.map((m) => ukmecResults.find((r) => r.method === m)?.category);
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

describe('UKMEC Grading Engine', () => {
  it('returns UKMEC 1 for every method UKMEC covers for a healthy patient', () => {
    const data = createHealthyPatient();
    const result = evaluateUKMEC(data);
    const covered = result.ukmecResults.filter((r) => r.status !== 'not-covered');
    expect(covered).toHaveLength(8);
    for (const methodResult of covered) {
      expect(methodResult.category).toBe(1);
      expect(methodResult.status).toBe('final');
    }
    expect(result.overallHighestCategory).toBe(1);
    expect(result.missingItems).toEqual([]);
    expect(result.firedRules).toHaveLength(0);
  });

  it('gives no category to methods UKMEC does not classify', () => {
    const { ukmecResults } = evaluateUKMEC(createHealthyPatient());
    for (const method of ['barrier', 'natural-methods', 'sterilisation']) {
      expect(ukmecResults.find((r) => r.method === method)).toMatchObject({
        category: null,
        status: 'not-covered'
      });
    }
  });

  // UKMEC 2016 (amended 2019) summary table, copied by hand: each row in column order.
  it.each<[string, (d: AssessmentData) => void, number[]]>([
    ['migraine with aura', (d) => (d.medicalHistory.migraineWithAura = 'yes'), [1, 2, 2, 2, 2, 4]],
    ['venous thromboembolism', (d) => (d.medicalHistory.dvtHistory = 'yes'), [1, 2, 2, 2, 2, 4]],
    ['breast cancer', (d) => (d.medicalHistory.breastCancer = 'yes'), [1, 4, 4, 4, 4, 4]],
    ['severe liver disease', (d) => (d.medicalHistory.liverDisease = 'yes'), [1, 3, 3, 3, 3, 4]],
    ['diabetes', (d) => (d.medicalHistory.diabetes = 'yes'), [1, 2, 2, 2, 2, 3]],
    ['controlled hypertension', (d) => (d.medicalHistory.hypertension = 'yes'), [1, 1, 1, 2, 1, 3]],
    [
      'blood pressure 145/80',
      (d) => (d.cardiovascularRisk.bloodPressureSystolic = 145),
      [1, 1, 1, 1, 1, 3]
    ],
    ['BMI 32', (d) => (d.cardiovascularRisk.bmi = 32), [1, 1, 1, 1, 1, 2]],
    ['BMI 38', (d) => (d.cardiovascularRisk.bmi = 38), [1, 1, 1, 1, 1, 3]]
  ])('%s matches its UKMEC row', (_name, answer, expected) => {
    const data = createHealthyPatient();
    answer(data);
    expect(columns(data)).toEqual(expected);
  });

  it('gives the pill, patch and ring one category: heavy smoker aged 40 is 4 for all three', () => {
    const data = createHealthyPatient();
    data.demographics.dateOfBirth = '1986-01-01';
    data.cardiovascularRisk.smoking = 'current-heavy';
    data.lifestyleFactors.smokingStatus = 'current-heavy';
    const { ukmecResults } = evaluateUKMEC(data);
    for (const method of chcMethods) {
      expect(ukmecResults.find((r) => r.method === method)?.category).toBe(4);
    }
  });

  it('uses a blood pressure of 170/110 when the hypertension question is blank', () => {
    const data = createHealthyPatient();
    data.medicalHistory.hypertension = '';
    data.cardiovascularRisk.bloodPressureSystolic = 170;
    data.cardiovascularRisk.bloodPressureDiastolic = 110;
    const result = evaluateUKMEC(data);
    expect(columns(data)[5]).toBe(4);
    expect(result.overallHighestCategory).toBe(4);
  });

  it('uses the diastolic pressure alone', () => {
    const data = createHealthyPatient();
    data.cardiovascularRisk.bloodPressureDiastolic = 102;
    expect(columns(data)[5]).toBe(4);
  });

  it('uses the heavier of two smoking answers that disagree', () => {
    const data = createHealthyPatient();
    data.demographics.dateOfBirth = '1986-01-01';
    data.lifestyleFactors.smokingStatus = 'current-heavy';
    expect(columns(data)[5]).toBe(4);
  });

  it('classifies the weeks after delivery', () => {
    const data = createHealthyPatient();
    data.reproductiveHistory.para = 1;
    data.reproductiveHistory.breastfeeding = 'yes';
    data.reproductiveHistory.lastDeliveryDate = daysAgo(35);
    expect(columns(data)).toEqual([1, 1, 1, 2, 1, 4]);
    data.reproductiveHistory.lastDeliveryDate = daysAgo(100);
    expect(columns(data)).toEqual([1, 1, 1, 1, 1, 2]);
    data.reproductiveHistory.breastfeeding = 'no';
    data.reproductiveHistory.lastDeliveryDate = daysAgo(10);
    expect(columns(data)).toEqual([3, 3, 1, 2, 1, 4]);
  });
});

describe('Incomplete answers', () => {
  it('withholds UKMEC 1 while a question that could raise it is unanswered', () => {
    const data = createHealthyPatient();
    data.medicalHistory.breastCancer = '';
    const result = evaluateUKMEC(data);
    expect(result.missingItems).toEqual(['Breast cancer']);
    expect(result.overallHighestCategory).toBeNull();
    // Breast cancer cannot raise the copper IUD.
    expect(columns(data)).toEqual([1, null, null, null, null, null]);
  });

  it('shows a higher category as the least it can be', () => {
    const data = createHealthyPatient();
    data.cardiovascularRisk.bmi = 38;
    data.medicalHistory.migraineWithAura = '';
    const result = evaluateUKMEC(data);
    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc).toMatchObject({ category: 3, status: 'at-least' });
    expect(result.provisional).toBe(true);
    expect(ukmecLabel(3, 'at-least')).toBe('At least UKMEC 3 - Risks outweigh advantages');
  });

  it('names the missing questions in a flag', () => {
    const data = createHealthyPatient();
    data.medicalHistory.hiv = '';
    const { ukmecResults } = evaluateUKMEC(data);
    const flag = detectAdditionalFlags(data, ukmecResults).find(
      (f) => f.id === 'FLAG-INCOMPLETE-001'
    );
    expect(flag?.message).toContain('HIV');
    expect(flag?.priority).toBe('medium');
  });
});

describe('UKMEC categories by method', () => {
  it('returns UKMEC 4 for CHC methods when migraine with aura', () => {
    const data = createHealthyPatient();
    data.medicalHistory.migraineWithAura = 'yes';
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(4);

    const patch = result.ukmecResults.find((r) => r.method === 'patch');
    expect(patch?.category).toBe(4);

    const ring = result.ukmecResults.find((r) => r.method === 'vaginal-ring');
    expect(ring?.category).toBe(4);

    const pop = result.ukmecResults.find((r) => r.method === 'progestogen-only-pill');
    expect(pop?.category).toBe(2);
  });

  it('returns UKMEC 4 for CHC methods when DVT history', () => {
    const data = createHealthyPatient();
    data.medicalHistory.dvtHistory = 'yes';
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(4);

    // Copper IUD should be safe
    const iud = result.ukmecResults.find((r) => r.method === 'copper-iud');
    expect(iud?.category).toBe(1);
  });

  it('returns UKMEC 4 for all hormonal methods when breast cancer', () => {
    const data = createHealthyPatient();
    data.medicalHistory.breastCancer = 'yes';
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(4);

    const pop = result.ukmecResults.find((r) => r.method === 'progestogen-only-pill');
    expect(pop?.category).toBe(4);

    const implant = result.ukmecResults.find((r) => r.method === 'implant');
    expect(implant?.category).toBe(4);

    // Copper IUD should be safe
    const iud = result.ukmecResults.find((r) => r.method === 'copper-iud');
    expect(iud?.category).toBe(1);
  });

  it('returns UKMEC 4 for CHC with severe hypertension', () => {
    const data = createHealthyPatient();
    data.medicalHistory.hypertension = 'yes';
    data.cardiovascularRisk.bloodPressureSystolic = 170;
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(4);
  });

  it('returns UKMEC 3 for CHC with moderate hypertension', () => {
    const data = createHealthyPatient();
    data.medicalHistory.hypertension = 'yes';
    data.cardiovascularRisk.bloodPressureSystolic = 145;
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(3);
  });

  it('returns UKMEC 3 for CHC with obesity (BMI >= 35)', () => {
    const data = createHealthyPatient();
    data.cardiovascularRisk.bmi = 38;
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(3);
  });

  it('handles smoker aged >= 35', () => {
    const data = createHealthyPatient();
    data.demographics.dateOfBirth = '1985-01-01';
    data.cardiovascularRisk.smoking = 'current-light';
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(3);
  });

  it('handles heavy smoker aged >= 35', () => {
    const data = createHealthyPatient();
    data.demographics.dateOfBirth = '1985-01-01';
    data.cardiovascularRisk.smoking = 'current-heavy';
    const result = evaluateUKMEC(data);

    const coc = result.ukmecResults.find((r) => r.method === 'combined-oral');
    expect(coc?.category).toBe(4);
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for healthy patient', () => {
    const data = createHealthyPatient();
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    expect(flags).toHaveLength(0);
  });

  it('flags migraine with aura', () => {
    const data = createHealthyPatient();
    data.medicalHistory.migraineWithAura = 'yes';
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    expect(flags.some((f) => f.id === 'FLAG-MIGRAINE-AURA')).toBe(true);
  });

  it('flags DVT history', () => {
    const data = createHealthyPatient();
    data.medicalHistory.dvtHistory = 'yes';
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    expect(flags.some((f) => f.id === 'FLAG-DVT')).toBe(true);
  });

  it('flags preferred method with UKMEC >= 3', () => {
    const data = createHealthyPatient();
    data.medicalHistory.migraineWithAura = 'yes';
    data.preferencesPriorities.preferredMethod = 'combined-oral';
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    expect(flags.some((f) => f.id === 'FLAG-PREFERRED-UKMEC')).toBe(true);
  });

  it('flags uncontrolled hypertension', () => {
    const data = createHealthyPatient();
    data.medicalHistory.hypertension = 'yes';
    data.cardiovascularRisk.bloodPressureSystolic = 165;
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    expect(flags.some((f) => f.id === 'FLAG-HYPERTENSION')).toBe(true);
  });

  it('flags breast cancer', () => {
    const data = createHealthyPatient();
    data.medicalHistory.breastCancer = 'yes';
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    expect(flags.some((f) => f.id === 'FLAG-BREAST-CANCER')).toBe(true);
  });

  it('flags smoker aged >= 35', () => {
    const data = createHealthyPatient();
    data.demographics.dateOfBirth = '1985-01-01';
    data.cardiovascularRisk.smoking = 'current-light';
    data.lifestyleFactors.smokingStatus = 'current-light';
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    expect(flags.some((f) => f.id === 'FLAG-SMOKER-35')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createHealthyPatient();
    data.medicalHistory.migraineWithAura = 'yes';
    data.medicalHistory.hiv = 'yes';
    data.medicalHistory.stiHistory = 'yes';
    const { ukmecResults } = evaluateUKMEC(data);
    const flags = detectAdditionalFlags(data, ukmecResults);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});

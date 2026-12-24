import { describe, it, expect } from 'vitest';
import { calculateGold } from './gold-grader';
import { detectAdditionalFlags } from './flagged-issues';
import type { AssessmentData } from './types';
import { catImpactLabel, goldGroupLabel, goldResultLabel } from './utils';

function createHealthyPatient(): AssessmentData {
  return {
    demographics: {
      givenName: 'John',
      familyName: 'Doe',
      dateOfBirth: '1960-01-01',
      sex: 'male',
      weight: 75,
      height: 175,
      bmi: 24.5
    },
    chiefComplaint: {
      primarySymptom: '',
      symptomDuration: '',
      dyspnoeaGradeMRC: ''
    },
    spirometry: {
      fev1: null,
      fvc: null,
      fev1FvcRatio: null,
      fev1PercentPredicted: null,
      bronchodilatorResponse: ''
    },
    symptomAssessment: {
      catScore: null,
      mmrcDyspnoea: '',
      coughFrequency: '',
      sputumProduction: ''
    },
    exacerbationHistory: {
      exacerbationsPerYear: null,
      hospitalizationsPerYear: null,
      icuAdmissions: null,
      intubationHistory: ''
    },
    currentMedications: {
      saba: 'no',
      laba: 'no',
      lama: 'no',
      ics: 'no',
      oralCorticosteroids: 'no',
      oxygenTherapy: 'no',
      oxygenLitresPerMinute: null,
      nebulizers: 'no',
      otherMedications: []
    },
    allergies: [],
    comorbidities: {
      cardiovascularDisease: 'no',
      cardiovascularDetails: '',
      diabetes: 'no',
      osteoporosis: 'no',
      depression: 'no',
      lungCancer: 'no',
      lungCancerDetails: '',
      otherComorbidities: ''
    },
    smokingExposures: {
      smokingStatus: 'never',
      packYears: null,
      occupationalExposures: 'no',
      occupationalDetails: '',
      biomassFuelExposure: 'no'
    },
    functionalStatus: {
      exerciseTolerance: 'vigorous-exercise',
      sixMinuteWalkDistance: null,
      oxygenSaturationRest: 98,
      oxygenSaturationExertion: 96,
      adlLimitations: 'no',
      adlDetails: ''
    }
  };
}

function withSpirometry(ratio: number, fev1: number): AssessmentData {
  const data = createHealthyPatient();
  data.spirometry.fev1FvcRatio = ratio;
  data.spirometry.fev1PercentPredicted = fev1;
  data.symptomAssessment.catScore = 5;
  data.symptomAssessment.mmrcDyspnoea = '1';
  data.exacerbationHistory.exacerbationsPerYear = 0;
  data.exacerbationHistory.hospitalizationsPerYear = 0;
  return data;
}

describe('GOLD grade', () => {
  // The GOLD report table: FEV1 % predicted when FEV1/FVC is below 0.70.
  it.each([
    [80, 1],
    [79, 2],
    [50, 2],
    [49, 3],
    [30, 3],
    [29, 4]
  ])('FEV1 %i%% predicted is GOLD %i', (fev1, stage) => {
    expect(calculateGold(withSpirometry(0.69, fev1)).goldStage).toBe(stage);
  });

  it('gives no grade or group when FEV1/FVC is 0.70 or more', () => {
    const data = withSpirometry(0.7, 25);
    data.exacerbationHistory.exacerbationsPerYear = 4;
    const result = calculateGold(data);
    expect(result).toMatchObject({ goldStatus: 'not-copd', goldStage: null, abcdGroup: '' });
    expect(goldResultLabel(result.goldStatus, result.goldStage)).toContain('Not COPD');
    expect(goldGroupLabel(result.goldStatus, result.abcdGroup)).toBe('Not applicable');
  });

  it('works the ratio out from the volumes, not the rounded ratio', () => {
    const data = withSpirometry(0.7, 65);
    data.spirometry.fev1 = 2.79;
    data.spirometry.fvc = 4;
    expect(calculateGold(data).goldStage).toBe(2);
  });

  it('is not changed by symptoms, treatment, comorbidity or smoking', () => {
    const data = withSpirometry(0.65, 85);
    data.symptomAssessment.catScore = 35;
    data.exacerbationHistory.icuAdmissions = 1;
    data.currentMedications.oxygenTherapy = 'yes';
    data.comorbidities.lungCancer = 'yes';
    data.smokingExposures.smokingStatus = 'current';
    data.demographics.bmi = 17;
    const result = calculateGold(data);
    expect(result.goldStage).toBe(1);
    expect(result.firedRules.map((r) => r.id)).toEqual(['GOLD-001']);
  });

  it('is incomplete, not GOLD 1, without spirometry', () => {
    const data = createHealthyPatient();
    const result = calculateGold(data);
    expect(result).toMatchObject({ goldStatus: 'incomplete', goldStage: null, abcdGroup: '' });
    expect(goldResultLabel(result.goldStatus, result.goldStage)).toBe('Incomplete');
    expect(goldGroupLabel(result.goldStatus, result.abcdGroup)).toBe('Incomplete');
    expect(result.missingItems).toHaveLength(5);
    expect(detectAdditionalFlags(data).map((f) => f.id)).toEqual(['FLAG-INCOMPLETE-001']);
  });
});

describe('GOLD A/B/E group', () => {
  it.each([
    [9, '1', 1, 0, 'A'],
    [10, '1', 1, 0, 'B'],
    [9, '2', 0, 0, 'B'],
    [5, '0', 2, 0, 'E'],
    [5, '0', 0, 1, 'E']
  ] as const)(
    'CAT %i, mMRC %s, %i exacerbations, %i admissions is group %s',
    (cat, mmrc, exacerbations, admissions, group) => {
      const data = withSpirometry(0.6, 60);
      data.symptomAssessment.catScore = cat;
      data.symptomAssessment.mmrcDyspnoea = mmrc;
      data.exacerbationHistory.exacerbationsPerYear = exacerbations;
      data.exacerbationHistory.hospitalizationsPerYear = admissions;
      expect(calculateGold(data).abcdGroup).toBe(group);
    }
  );

  it('is withheld while admissions are unanswered, but E does not wait', () => {
    const data = withSpirometry(0.6, 60);
    data.exacerbationHistory.hospitalizationsPerYear = null;
    expect(calculateGold(data)).toMatchObject({
      goldStage: 2,
      abcdGroup: '',
      missingItems: ['hospital admissions per year']
    });
    data.exacerbationHistory.exacerbationsPerYear = 2;
    expect(calculateGold(data)).toMatchObject({ abcdGroup: 'E', missingItems: [] });
  });
});

describe('CAT impact', () => {
  it.each([
    [9, 'Low impact'],
    [10, 'Medium impact'],
    [20, 'Medium impact'],
    [21, 'High impact'],
    [30, 'High impact'],
    [31, 'Very high impact']
  ])('CAT %i is %s', (score, label) => {
    expect(catImpactLabel(score)).toBe(label);
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for healthy patient', () => {
    const data = withSpirometry(0.65, 85);
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags very severe airflow limitation', () => {
    const data = createHealthyPatient();
    data.spirometry.fev1PercentPredicted = 25;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-SPIRO-001')).toBe(true);
  });

  it('flags resting desaturation', () => {
    const data = createHealthyPatient();
    data.functionalStatus.oxygenSaturationRest = 89;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-O2-001')).toBe(true);
  });

  it('flags intubation history', () => {
    const data = createHealthyPatient();
    data.exacerbationHistory.intubationHistory = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-INTUB-001')).toBe(true);
  });

  it('flags current smoker', () => {
    const data = createHealthyPatient();
    data.smokingExposures.smokingStatus = 'current';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-SMOKE-001')).toBe(true);
  });

  it('flags anaphylaxis allergy', () => {
    const data = createHealthyPatient();
    data.allergies = [
      { allergen: 'Penicillin', reaction: 'Rash and swelling', severity: 'anaphylaxis' }
    ];
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.category === 'Allergy' && f.priority === 'high')).toBe(true);
  });

  it('flags lung cancer', () => {
    const data = createHealthyPatient();
    data.comorbidities.lungCancer = 'yes';
    data.comorbidities.lungCancerDetails = 'Stage IIA NSCLC';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-CANCER-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createHealthyPatient();
    data.smokingExposures.smokingStatus = 'current';
    data.smokingExposures.occupationalExposures = 'yes';
    data.comorbidities.osteoporosis = 'yes';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});

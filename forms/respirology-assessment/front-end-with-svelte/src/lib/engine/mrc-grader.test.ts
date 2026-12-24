import { describe, it, expect } from 'vitest';
import { calculateMRC } from './mrc-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { mrcRules } from './mrc-rules';
import type { AssessmentData } from './types';
import { mrcGradeName, STOP_BANG_ITEMS, stopBang } from './utils';

function createHealthyPatient(): AssessmentData {
  return {
    demographics: {
      givenName: 'John',
      familyName: 'Doe',
      dateOfBirth: '1985-01-01',
      sex: 'male',
      weight: 75,
      height: 175,
      bmi: 24.5
    },
    chiefComplaint: {
      primarySymptom: '',
      onsetDate: '',
      duration: '',
      severityRating: null
    },
    dyspnoeaAssessment: {
      mrcGrade: '1',
      triggers: '',
      exerciseToleranceMetres: null,
      orthopnoea: 'no',
      orthopnoeaPillows: null,
      pnd: 'no'
    },
    coughAssessment: {
      duration: '',
      character: '',
      sputumVolume: '',
      sputumColour: '',
      haemoptysis: 'no',
      haemoptysisDetails: ''
    },
    respiratoryHistory: {
      asthma: 'no',
      copd: 'no',
      copdSeverity: '',
      bronchiectasis: 'no',
      interstitialLungDisease: 'no',
      ildType: '',
      tuberculosis: 'no',
      tbTreatmentComplete: '',
      pneumonia: 'no',
      pneumoniaRecurrent: '',
      pulmonaryEmbolism: 'no',
      peDate: ''
    },
    pulmonaryFunction: {
      fev1: null,
      fvc: null,
      fev1FvcRatio: null,
      dlco: null,
      tlc: null,
      oxygenSaturation: 98
    },
    currentMedications: {
      inhalers: [],
      nebulizers: [],
      oxygenTherapy: 'no',
      oxygenDelivery: '',
      oxygenFlowRate: null,
      oralSteroids: 'no',
      oralSteroidDetails: '',
      antibiotics: 'no',
      antibioticDetails: ''
    },
    allergies: {
      drugAllergies: [],
      environmentalAllergens: []
    },
    smokingExposures: {
      smokingStatus: 'never',
      packYears: null,
      vaping: 'no',
      vapingDetails: '',
      occupationalExposure: 'no',
      occupationalDetails: '',
      asbestosExposure: 'no',
      asbestosDetails: '',
      pets: 'no',
      petDetails: ''
    },
    sleepFunctional: {
      sleepQuality: 'good',
      osaScreenSnoring: 'no',
      osaScreenTired: 'no',
      osaScreenObservedApnoea: 'no',
      osaScreenHypertension: 'no',
      osaScreenBMIOver35: 'no',
      osaScreenAge50Plus: 'no',
      osaScreenNeckOver40cm: 'no',
      osaScreenMale: 'no',
      stopBangScore: 0,
      daytimeSomnolence: 'no',
      epworthScore: null,
      functionalStatus: 'independent'
    }
  };
}

describe('MRC Grading Engine', () => {
  it.each(['1', '2', '3', '4', '5'] as const)('returns the recorded grade %s', (grade) => {
    const data = createHealthyPatient();
    data.dyspnoeaAssessment.mrcGrade = grade;
    const result = calculateMRC(data);
    expect(result.mrcGrade).toBe(Number(grade));
    expect(result.firedRules.map((r) => r.id)).toEqual([`MRC-GRADE-${grade}`]);
  });

  it('gives no grade when none is recorded', () => {
    const data = createHealthyPatient();
    data.dyspnoeaAssessment.mrcGrade = '';
    const result = calculateMRC(data);
    expect(result.mrcGrade).toBeNull();
    expect(result.missingItems).toEqual(['MRC dyspnoea grade']);
    expect(mrcGradeName(result.mrcGrade)).toBe('Incomplete');
    expect(detectAdditionalFlags(data).map((f) => f.id)).toEqual(['FLAG-INCOMPLETE-001']);
  });

  it('does not raise the grade for test results, diagnoses or treatment', () => {
    const data = createHealthyPatient();
    data.dyspnoeaAssessment.mrcGrade = '2';
    data.pulmonaryFunction.fev1 = 25;
    data.pulmonaryFunction.fev1FvcRatio = 50;
    data.pulmonaryFunction.oxygenSaturation = 85;
    data.currentMedications.oxygenTherapy = 'yes';
    data.respiratoryHistory.copd = 'yes';
    data.respiratoryHistory.copdSeverity = 'severe';
    data.sleepFunctional.functionalStatus = 'dependent';
    expect(calculateMRC(data).mrcGrade).toBe(2);
    expect(detectAdditionalFlags(data).map((f) => f.id)).toEqual([
      'FLAG-RESP-FAIL-001',
      'FLAG-RESP-FAIL-002',
      'FLAG-O2-001',
      'FLAG-SPIRO-001',
      'FLAG-HIST-001',
      'FLAG-FUNC-001'
    ]);
  });

  it('detects all rule IDs are unique', () => {
    const ids = mrcRules.map((r) => r.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('STOP-Bang', () => {
  /** The first `yes` items answered yes, the next `no` items no, the rest blank. */
  function answers(yes: number, no: number) {
    const sf = createHealthyPatient().sleepFunctional;
    STOP_BANG_ITEMS.forEach((item, i) => {
      sf[item.key] = i < yes ? 'yes' : i < yes + no ? 'no' : '';
    });
    return sf;
  }

  it('has eight items, with high blood pressure', () => {
    expect(STOP_BANG_ITEMS).toHaveLength(8);
    expect(STOP_BANG_ITEMS.map((i) => i.key)).toContain('osaScreenHypertension');
    expect(stopBang(answers(8, 0)).score).toBe(8);
  });

  it.each([
    [0, 'low'],
    [2, 'low'],
    [3, 'intermediate'],
    [4, 'intermediate'],
    [5, 'high'],
    [8, 'high']
  ] as const)('puts %i of 8 in the %s band', (yes, band) => {
    expect(stopBang(answers(yes, 8 - yes))).toMatchObject({ score: yes, band, provisional: false });
  });

  it('withholds the low band while an item is unanswered', () => {
    const result = stopBang(answers(2, 5));
    expect(result).toMatchObject({ score: null, band: '', missing: ['sex'] });
    expect(result.label).toBe('Incomplete (1 of 8 items not answered)');
  });

  it('shows an intermediate band as provisional and a high band as final', () => {
    expect(stopBang(answers(3, 0)).label).toBe('at least 3/8 (at least intermediate risk of OSA)');
    expect(stopBang(answers(5, 0))).toMatchObject({ band: 'high', provisional: false });
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for healthy patient', () => {
    const data = createHealthyPatient();
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags haemoptysis', () => {
    const data = createHealthyPatient();
    data.coughAssessment.haemoptysis = 'yes';
    data.coughAssessment.haemoptysisDetails = 'small amount';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-HAEM-001')).toBe(true);
    expect(flags.some((f) => f.priority === 'high')).toBe(true);
  });

  it('flags acute respiratory failure risk', () => {
    const data = createHealthyPatient();
    data.pulmonaryFunction.oxygenSaturation = 85;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-RESP-FAIL-001')).toBe(true);
  });

  it('flags PE history', () => {
    const data = createHealthyPatient();
    data.respiratoryHistory.pulmonaryEmbolism = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-PE-001')).toBe(true);
  });

  it('flags oxygen dependency', () => {
    const data = createHealthyPatient();
    data.currentMedications.oxygenTherapy = 'yes';
    data.currentMedications.oxygenDelivery = 'nasal-cannula';
    data.currentMedications.oxygenFlowRate = 2;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-O2-001')).toBe(true);
  });

  it('flags OSA risk', () => {
    const data = createHealthyPatient();
    for (const { key } of STOP_BANG_ITEMS.slice(0, 6)) data.sleepFunctional[key] = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-OSA-001')).toBe(true);
  });

  it('flags anaphylaxis allergy', () => {
    const data = createHealthyPatient();
    data.allergies.drugAllergies = [
      { allergen: 'Penicillin', reaction: 'Rash and swelling', severity: 'anaphylaxis' }
    ];
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.category === 'Allergy' && f.priority === 'high')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createHealthyPatient();
    data.coughAssessment.haemoptysis = 'yes';
    data.currentMedications.oxygenTherapy = 'yes';
    data.sleepFunctional.daytimeSomnolence = 'yes';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});

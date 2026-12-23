import { describe, it, expect } from 'vitest';
import { calculateQrisk3Grade } from './qrisk3-grader.js';
import { nextStepText } from './utils.js';
import type { AssessmentData } from './types.js';

/**
 * A blank assessment (mirrors the store's `createDefaultAssessment`). Defined
 * locally so the engine tests never import the store, which pulls in the
 * SvelteKit-only `$app/environment` module.
 */
function createDefaultAssessment(): AssessmentData {
  return {
    context: { clinicianName: '', clinicianRole: '', assessedAt: '', careSetting: '' },
    identification: {
      patientIdentifier: '',
      age: null,
      sex: '',
      ethnicity: '',
      townsendScore: null,
      postcode: ''
    },
    eligibility: { hasEstablishedCvd: '', hasFamilialHypercholesterolaemia: '' },
    lifestyle: { smokingStatus: '', bodyMassIndex: null },
    cardiometabolic: {
      diabetesStatus: '',
      cholesterolHdlRatio: null,
      systolicBloodPressure: null,
      systolicBloodPressureSd: null,
      onBloodPressureTreatment: ''
    },
    comorbidities: {
      familyHistoryChd: '',
      atrialFibrillation: '',
      chronicKidneyDiseaseStage: '',
      migraine: '',
      rheumatoidArthritis: '',
      systemicLupusErythematosus: '',
      severeMentalIllness: '',
      erectileDysfunction: ''
    },
    medication: { onAtypicalAntipsychotics: '', onCorticosteroids: '' },
    note: { clinicalNote: '' }
  };
}

/** A complete record that the old substitute formula put above 20%. */
function completeRecord(): AssessmentData {
  const d = createDefaultAssessment();
  Object.assign(d.identification, { age: 64, sex: 'male', ethnicity: 'indian' });
  d.eligibility = { hasEstablishedCvd: 'no', hasFamilialHypercholesterolaemia: 'no' };
  d.lifestyle = { smokingStatus: 'moderate', bodyMassIndex: 30 };
  Object.assign(d.cardiometabolic, {
    diabetesStatus: 'type2',
    cholesterolHdlRatio: 5,
    systolicBloodPressure: 150,
    onBloodPressureTreatment: 'yes'
  });
  d.comorbidities = {
    familyHistoryChd: 'yes',
    atrialFibrillation: 'no',
    chronicKidneyDiseaseStage: 'none',
    migraine: 'no',
    rheumatoidArthritis: 'no',
    systemicLupusErythematosus: 'no',
    severeMentalIllness: 'no',
    erectileDysfunction: 'no'
  };
  d.medication = { onAtypicalAntipsychotics: 'no', onCorticosteroids: 'no' };
  return d;
}

const flagIds = (d: AssessmentData) => calculateQrisk3Grade(d).flaggedIssues.map((f) => f.id);

describe('QRISK3 record', () => {
  it('never gives a percentage, band, or heart age', () => {
    for (const d of [createDefaultAssessment(), completeRecord()]) {
      expect(calculateQrisk3Grade(d)).toMatchObject({
        tenYearRiskPercent: null,
        riskBand: '',
        heartAge: null,
        linearPredictor: null
      });
    }
  });

  it('never gives statin advice', () => {
    const ineligible = completeRecord();
    ineligible.eligibility.hasEstablishedCvd = 'yes';
    for (const d of [createDefaultAssessment(), completeRecord(), ineligible]) {
      const g = calculateQrisk3Grade(d);
      expect(JSON.stringify(g) + nextStepText(g)).not.toMatch(/statin/i);
    }
  });

  it('points a complete record to the QRISK3 calculator', () => {
    const g = calculateQrisk3Grade(completeRecord());
    expect(g).toMatchObject({ inputStatus: 'complete', missingItems: [], flaggedIssues: [] });
    expect(nextStepText(g)).toContain('https://qrisk.org');
  });

  it('names the items still needed', () => {
    const d = completeRecord();
    d.lifestyle.smokingStatus = '';
    d.comorbidities.migraine = '';
    const g = calculateQrisk3Grade(d);
    expect(g).toMatchObject({
      inputStatus: 'incomplete',
      missingItems: ['smoking status', 'migraine']
    });
    expect(flagIds(d)).toEqual(['F-INCOMPLETE-ASSESSMENT-001']);
  });

  it('does not ask for the optional inputs', () => {
    const g = calculateQrisk3Grade(completeRecord());
    expect(g.inputs.find((i) => i.id === 'Q-TOWNSEND')?.value).toBe('');
    expect(g.missingItems).toEqual([]);
  });

  it('asks about erectile dysfunction only for men', () => {
    const d = completeRecord();
    d.identification.sex = 'female';
    d.comorbidities.erectileDysfunction = '';
    const g = calculateQrisk3Grade(d);
    expect(g.missingItems).toEqual([]);
    expect(g.inputs.some((i) => i.id === 'Q-ED')).toBe(false);
  });
});

describe('QRISK3 flags', () => {
  it.each([
    [24, true],
    [25, false],
    [84, false],
    [85, true]
  ])('treats age %i as outside the valid range: %s', (age, outside) => {
    const d = completeRecord();
    d.identification.age = age;
    expect(flagIds(d).includes('F-NOT-ELIGIBLE-001')).toBe(outside);
  });

  it('raises the not-eligible flag for established CVD and FH', () => {
    const d = completeRecord();
    d.eligibility = { hasEstablishedCvd: 'yes', hasFamilialHypercholesterolaemia: 'yes' };
    const g = calculateQrisk3Grade(d);
    expect(g.inputStatus).toBe('not-eligible');
    expect(g.eligibilityReasons).toHaveLength(2);
  });

  it('raises missing-cholesterol and incomplete flags for a blank form', () => {
    expect(flagIds(createDefaultAssessment())).toEqual([
      'F-MISSING-CHOLESTEROL-001',
      'F-INCOMPLETE-ASSESSMENT-001'
    ]);
  });

  it('raises the severe-hypertension flag at 180 mmHg, after a high flag', () => {
    const d = completeRecord();
    d.cardiometabolic.systolicBloodPressure = 180;
    d.eligibility.hasEstablishedCvd = 'yes';
    expect(flagIds(d)).toEqual(['F-NOT-ELIGIBLE-001', 'F-SEVERE-HYPERTENSION-001']);
  });
});

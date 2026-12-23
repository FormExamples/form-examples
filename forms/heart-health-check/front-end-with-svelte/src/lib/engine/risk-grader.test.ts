import { describe, it, expect } from 'vitest';
import { calculateRisk, gradeAssessment } from './risk-grader.js';
import { nextStepText } from './qrisk3-inputs.js';
import { createDefaultAssessmentData, calculateBMI, calculateTcHdlRatio } from './utils.js';
import type { AssessmentData } from './types.js';

/** A default assessment with age and sex set. */
function withAgeSex(age: number, sex: string): AssessmentData {
  const data = createDefaultAssessmentData();
  data.demographicsEthnicity.age = age;
  data.demographicsEthnicity.sex = sex;
  return data;
}

describe('helper calculations', () => {
  it('calculateBMI computes weight/height^2', () => {
    // 80kg at 1.8m -> 24.7
    expect(calculateBMI(180, 80)).toBe(24.7);
    expect(calculateBMI(null, 80)).toBeNull();
    expect(calculateBMI(0, 80)).toBeNull();
  });

  it('calculateTcHdlRatio divides total by HDL', () => {
    expect(calculateTcHdlRatio(5, 1.25)).toBe(4);
    expect(calculateTcHdlRatio(5, 0)).toBeNull();
  });
});

/** Every QRISK3 input answered, with several risk factors. */
function completeRecord(): AssessmentData {
  const data = withAgeSex(65, 'male');
  data.demographicsEthnicity.ethnicity = 'whiteBritish';
  data.bloodPressure.systolicBP = 185;
  data.bloodPressure.onBPTreatment = 'yes';
  data.cholesterol.totalHDLRatio = 9;
  data.cholesterol.onStatin = 'no';
  Object.assign(data.medicalConditions, {
    hasDiabetes: 'type2',
    hasAtrialFibrillation: 'no',
    hasRheumatoidArthritis: 'no',
    hasChronicKidneyDisease: 'yes',
    hasMigraine: 'no',
    hasSevereMentalIllness: 'no',
    hasErectileDysfunction: 'no',
    onAtypicalAntipsychotic: 'no',
    onCorticosteroids: 'no'
  });
  data.familyHistory.familyCVDUnder60 = 'no';
  data.smokingAlcohol.smokingStatus = 'heavySmoker';
  data.bodyMeasurements.bmi = 27;
  return data;
}

const flagIds = (data: AssessmentData) => gradeAssessment(data).additionalFlags.map((f) => f.id);
const ruleIds = (data: AssessmentData) => calculateRisk(data).firedRules.map((r) => r.id);

describe('calculateRisk', () => {
  it('never gives a percentage, category, or heart age', () => {
    for (const data of [createDefaultAssessmentData(), withAgeSex(30, 'male'), completeRecord()]) {
      expect(calculateRisk(data)).toMatchObject({
        riskCategory: '',
        tenYearRiskPercent: null,
        heartAge: null
      });
    }
  });

  it('has no findings for a blank assessment', () => {
    const r = calculateRisk(createDefaultAssessmentData());
    expect(r.inputStatus).toBe('incomplete');
    expect(r.firedRules).toEqual([]);
  });

  it('names the inputs still needed', () => {
    const data = completeRecord();
    data.cholesterol.totalHDLRatio = null;
    data.smokingAlcohol.smokingStatus = '';
    expect(calculateRisk(data)).toMatchObject({
      inputStatus: 'incomplete',
      missingItems: ['total cholesterol : HDL ratio', 'smoking status']
    });
    data.cholesterol.totalCholesterol = 5;
    data.cholesterol.hdlCholesterol = 1.25;
    expect(calculateRisk(data).missingItems).toEqual(['smoking status']);
  });

  it('points a complete record to the QRISK3 calculator', () => {
    const r = calculateRisk(completeRecord());
    expect(r).toMatchObject({ inputStatus: 'complete', missingItems: [] });
    expect(nextStepText(r)).toContain('https://qrisk.org');
  });

  it('keeps the findings that rest on recorded answers', () => {
    expect(ruleIds(completeRecord())).toEqual([
      'HHC-003',
      'HHC-004',
      'HHC-005',
      'HHC-007',
      'HHC-008',
      'HHC-011',
      'HHC-012'
    ]);
  });

  it('calls blood pressure normal without treatment only when treatment is answered no', () => {
    const data = withAgeSex(50, 'female');
    data.bloodPressure.systolicBP = 115;
    data.bloodPressure.diastolicBP = 75;
    expect(ruleIds(data)).not.toContain('HHC-017');
    data.bloodPressure.onBPTreatment = 'no';
    expect(ruleIds(data)).toContain('HHC-017');
  });
});

describe('flags', () => {
  it.each([
    [24, true],
    [25, false],
    [84, false],
    [85, true]
  ])('treats age %i as outside the QRISK3 range: %s', (age, outside) => {
    const data = completeRecord();
    data.demographicsEthnicity.age = age;
    expect(flagIds(data).includes('FLAG-AGE-001')).toBe(outside);
    expect(calculateRisk(data).inputStatus).toBe(outside ? 'not-eligible' : 'complete');
  });

  it('never gives statin advice', () => {
    const old = completeRecord();
    old.demographicsEthnicity.age = 90;
    for (const data of [createDefaultAssessmentData(), completeRecord(), old]) {
      const result = gradeAssessment(data);
      expect(JSON.stringify(result) + nextStepText(result)).not.toMatch(/statin/i);
    }
  });

  it('flags diabetes without lipid-lowering medicine only when that is answered no', () => {
    const data = completeRecord();
    expect(flagIds(data)).toContain('FLAG-DM-001');
    data.cholesterol.onStatin = '';
    expect(flagIds(data)).not.toContain('FLAG-DM-001');
  });
});

describe('gradeAssessment', () => {
  it('returns a well-formed result with flags and a timestamp', () => {
    const result = gradeAssessment(withAgeSex(60, 'male'));
    expect(result.additionalFlags.map((f) => f.id)).toEqual(['FLAG-INCOMPLETE-001']);
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
  });
});

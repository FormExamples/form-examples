import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { calculateRisk, gradeAssessment } from './risk-grader.js';
import { score2DiabetesPercent } from './score2-diabetes.js';
import { createDefaultAssessmentData } from './types.js';
import {
  hasEstablishedCvd,
  hba1cMmolMol,
  ckdStageFromEgfr,
  calculateBmi,
  riskCategoryText
} from './utils.js';
import type { AssessmentData } from './types.js';

describe('utility helpers', () => {
  it('hasEstablishedCvd detects prior CVD events', () => {
    expect(hasEstablishedCvd(createDefaultAssessmentData())).toBe(false);
    const data = createDefaultAssessmentData();
    data.cardiovascularHistory.previousStroke = 'yes';
    expect(hasEstablishedCvd(data)).toBe(true);
  });

  it('hba1cMmolMol converts percent via the IFCC formula', () => {
    const data = createDefaultAssessmentData();
    data.diabetesHistory.hba1cValue = 8.0;
    data.diabetesHistory.hba1cUnit = 'percent';
    // (8.0 - 2.15) * 10.929 ≈ 63.9
    expect(hba1cMmolMol(data)).toBeCloseTo(63.9, 1);
  });

  it('ckdStageFromEgfr bands eGFR into KDIGO stages', () => {
    expect(ckdStageFromEgfr(95)).toBe('G1');
    expect(ckdStageFromEgfr(60)).toBe('G2');
    expect(ckdStageFromEgfr(45)).toBe('G3a');
    expect(ckdStageFromEgfr(30)).toBe('G3b');
    expect(ckdStageFromEgfr(15)).toBe('G4');
    expect(ckdStageFromEgfr(10)).toBe('G5');
    expect(ckdStageFromEgfr(null)).toBe('');
  });

  it('calculateBmi computes weight/height^2', () => {
    expect(calculateBmi(180, 80)).toBe(24.7);
    expect(calculateBmi(0, 80)).toBeNull();
  });
});

type Case = Partial<{
  sex: string;
  dob: string;
  dx: number | null;
  hba1c: number | null;
  sbp: number | null;
  tc: number | null;
  hdl: number | null;
  egfr: number | null;
  smoking: string;
  region: string;
}>;

/** The paper's example: a man of 60 with less favourable diabetes values. */
function example(over: Case = {}): AssessmentData {
  const c = {
    sex: 'male',
    dob: '1966-03-01',
    dx: 50,
    hba1c: 70,
    sbp: 140,
    tc: 5.5,
    hdl: 1.3,
    egfr: 60,
    smoking: 'never',
    region: 'moderate',
    ...over
  };
  const data = createDefaultAssessmentData();
  data.patientDemographics.sex = c.sex;
  data.patientDemographics.dateOfBirth = c.dob;
  data.diabetesHistory.diabetesType = 'type2';
  data.diabetesHistory.ageAtDiagnosis = c.dx;
  data.diabetesHistory.hba1cValue = c.hba1c;
  data.diabetesHistory.hba1cUnit = 'mmolMol';
  data.bloodPressure.systolicBp = c.sbp;
  data.lipidProfile.totalCholesterol = c.tc;
  data.lipidProfile.hdlCholesterol = c.hdl;
  data.renalFunction.egfr = c.egfr;
  data.lifestyleFactors.smokingStatus = c.smoking;
  data.riskAssessmentSummary.riskRegion = c.region;
  Object.assign(data.cardiovascularHistory, {
    previousMi: 'no',
    previousStroke: 'no',
    previousTia: 'no',
    peripheralArterialDisease: 'no',
    heartFailure: 'no'
  });
  return data;
}

beforeAll(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-09-03T12:00:00Z'));
});
afterAll(() => {
  vi.useRealTimers();
});

describe('SCORE2-Diabetes equation', () => {
  // Eur Heart J 2023;44:2544-2556, structured graphical abstract.
  const favourable = { ageAtDiagnosis: 60, hba1c: 50, egfr: 90 };
  const lessFavourable = { ageAtDiagnosis: 50, hba1c: 70, egfr: 60 };
  it.each([
    ['low', favourable, 8.4, 6.1],
    ['moderate', favourable, 11.0, 7.6],
    ['high', favourable, 12.5, 11.1],
    ['veryHigh', favourable, 20.3, 20.6],
    ['low', lessFavourable, 12.9, 9.8],
    ['moderate', lessFavourable, 17.2, 12.7],
    ['high', lessFavourable, 21.0, 20.4],
    ['veryHigh', lessFavourable, 31.2, 34.0]
  ] as const)('matches the published examples in the %s region', (region, diabetes, man, woman) => {
    const shared = { age: 60, sbp: 140, totalChol: 5.5, hdlChol: 1.3, smoker: false, region };
    const risk = (sex: 'male' | 'female') => score2DiabetesPercent({ ...shared, ...diabetes, sex });
    expect(Math.abs(risk('male') - man)).toBeLessThan(0.11);
    expect(Math.abs(risk('female') - woman)).toBeLessThan(0.11);
  });
});

describe('calculateRisk', () => {
  it('has no category for a blank assessment', () => {
    const r = calculateRisk(createDefaultAssessmentData());
    expect(r).toMatchObject({ riskCategory: '', provisional: false, tenYearRiskPercent: null });
    expect(r.firedRules).toEqual([]);
  });

  it('takes the category from the score', () => {
    expect(calculateRisk(example())).toMatchObject({
      riskCategory: 'high',
      tenYearRiskPercent: 17.2
    });
  });

  it('does not call a man of 69 at 22.4% low risk because no rule fires', () => {
    const r = calculateRisk(
      example({ dob: '1957-03-01', hba1c: 47, sbp: 138, tc: 4.9, hdl: 1.1, egfr: 65 })
    );
    expect(r.tenYearRiskPercent).toBe(22.4);
    expect(r.riskCategory).toBe('veryHigh');
  });

  it('does not let a finding set the category', () => {
    const data = example();
    data.lipidProfile.triglycerides = 2.5;
    const r = calculateRisk(data);
    expect(r.firedRules.some((f) => f.id === 'CVR-020')).toBe(true);
    expect(r.riskCategory).toBe('high');
  });

  it('is very high, without a percentage, with established disease', () => {
    const data = createDefaultAssessmentData();
    data.cardiovascularHistory.previousMi = 'yes';
    expect(calculateRisk(data)).toMatchObject({
      riskCategory: 'veryHigh',
      tenYearRiskPercent: null,
      veryHighReasons: ['established cardiovascular disease']
    });
  });

  it('is very high with severe target-organ damage', () => {
    expect(calculateRisk(example({ egfr: 44 })).riskCategory).toBe('veryHigh');
    const albuminuria = example({ egfr: 52 });
    expect(calculateRisk(albuminuria).veryHighReasons).toEqual([]);
    albuminuria.renalFunction.urineAcr = 3;
    expect(calculateRisk(albuminuria).veryHighReasons).toEqual(['eGFR 45-59 with albuminuria']);
  });

  it('names missing inputs and withholds a low category', () => {
    const r = calculateRisk(
      example({ sex: 'female', dx: 60, hba1c: 40, sbp: 120, egfr: 90, hdl: null, region: 'low' })
    );
    expect(r).toMatchObject({ riskCategory: '', missingItems: ['HDL cholesterol'] });
  });

  it('shows a category the answers already reach as provisional', () => {
    const r = calculateRisk(example({ egfr: null }));
    expect(r).toMatchObject({ riskCategory: 'high', provisional: true, tenYearRiskPercent: null });
    expect(riskCategoryText(r)).toBe('At least High Risk (provisional)');
  });

  it('needs the HbA1c unit', () => {
    const data = example();
    data.diabetesHistory.hba1cUnit = '';
    expect(calculateRisk(data).missingItems).toEqual(['HbA1c and its unit']);
  });

  it('gives no result outside the ages and diabetes type it covers', () => {
    const young = calculateRisk(example({ dob: '1990-03-01', dx: 30 }));
    expect(young.notApplicable).toEqual(['age outside 40-79 years']);
    const type1 = example();
    type1.diabetesHistory.diabetesType = 'type1';
    expect(calculateRisk(type1)).toMatchObject({ riskCategory: '', tenYearRiskPercent: null });
  });
});

describe('gradeAssessment', () => {
  it('flags the inputs still needed', () => {
    const result = gradeAssessment(example({ smoking: '' }));
    const flag = result.additionalFlags.find((f) => f.id === 'FLAG-INCOMPLETE-001');
    expect(flag?.message).toContain('smoking status');
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
  });
});

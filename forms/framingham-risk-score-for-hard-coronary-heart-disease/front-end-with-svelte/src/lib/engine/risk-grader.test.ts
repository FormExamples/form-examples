import { describe, it, expect } from 'vitest';
import { calculateRisk } from './risk-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { createDefaultAssessment } from '#lib/stores/assessment.svelte.js';
import type { AssessmentData } from './types';

function withDemographics(over: Partial<AssessmentData['demographics']>): AssessmentData {
  const d = createDefaultAssessment();
  d.demographics = { ...d.demographics, ...over };
  return d;
}

/** A complete set of answers: man, 55, non-smoker, treated. */
function workedExample(): AssessmentData {
  const d = withDemographics({ age: 55, sex: 'male' });
  d.smokingHistory.smokingStatus = 'never';
  d.bloodPressure = { ...d.bloodPressure, systolicBp: 140, onBpTreatment: 'yes' };
  d.cholesterol = { ...d.cholesterol, totalCholesterol: 213, hdlCholesterol: 50 };
  return d;
}

describe('calculateRisk', () => {
  it('gives the worked example in doc/scoring-equations.md', () => {
    const r = calculateRisk(workedExample());
    expect(r.tenYearRiskPercent).toBe(9.9);
    expect(r.riskCategory).toBe('low');
    expect(r.provisional).toBe(false);
    expect(r.missingItems).toEqual([]);
  });

  it('adds the treatment term only above 120 mmHg systolic', () => {
    const percent = (systolicBp: number, onBpTreatment: 'yes' | 'no') => {
      const d = workedExample();
      d.bloodPressure = { ...d.bloodPressure, systolicBp, onBpTreatment };
      return calculateRisk(d).tenYearRiskPercent;
    };
    expect(percent(140, 'no')).toBe(7.9);
    expect(percent(120, 'yes')).toBe(6.5);
    expect(percent(120, 'no')).toBe(6.5);
  });

  it('withholds the result of a blank assessment and names all seven items', () => {
    const r = calculateRisk(createDefaultAssessment());
    expect(r.riskCategory).toBe('');
    expect(r.provisional).toBe(false);
    expect(r.tenYearRiskPercent).toBeNull();
    expect(r.missingItems).toHaveLength(7);
  });

  it.each([
    ['smoking status', (d: AssessmentData) => (d.smokingHistory.smokingStatus = '')],
    ['blood pressure treatment', (d: AssessmentData) => (d.bloodPressure.onBpTreatment = '')],
    ['systolic blood pressure', (d: AssessmentData) => (d.bloodPressure.systolicBp = null)],
    ['HDL cholesterol', (d: AssessmentData) => (d.cholesterol.hdlCholesterol = null)],
    ['total cholesterol', (d: AssessmentData) => (d.cholesterol.totalCholesterol = null)]
  ])('does not replace an unanswered %s with a normal value', (name, clear) => {
    const d = workedExample();
    clear(d);
    const r = calculateRisk(d);
    expect(r.tenYearRiskPercent).toBeNull();
    expect(r.riskCategory).toBe('');
    expect(r.missingItems).toEqual([name]);
    const flag = detectAdditionalFlags(d).find((f) => f.id === 'FLAG-INCOMPLETE-001');
    expect(flag?.message).toContain(name);
  });

  it('shows a raised category as provisional when the answers already reach it', () => {
    const d = withDemographics({ age: 68, sex: 'male' });
    d.smokingHistory.smokingStatus = 'current';
    d.bloodPressure = { ...d.bloodPressure, systolicBp: 165, onBpTreatment: 'yes' };
    d.cholesterol = { ...d.cholesterol, totalCholesterol: 290 };
    const r = calculateRisk(d);
    expect(r.riskCategory).toBe('intermediate');
    expect(r.provisional).toBe(true);
    expect(r.tenYearRiskPercent).toBeNull();
    expect(r.firedRules.some((f) => f.id === 'FRS-006')).toBe(false);
  });

  it('produces a low category for a favourable middle-aged non-smoker', () => {
    const d = withDemographics({ age: 49, sex: 'male' });
    d.smokingHistory.smokingStatus = 'never';
    d.bloodPressure = { ...d.bloodPressure, systolicBp: 118, onBpTreatment: 'no' };
    d.cholesterol = {
      ...d.cholesterol,
      totalCholesterol: 180,
      hdlCholesterol: 60,
      cholesterolUnit: 'mgDl'
    };
    const r = calculateRisk(d);
    expect(r.tenYearRiskPercent).toBeLessThan(10);
    expect(r.riskCategory).toBe('low');
  });

  it('produces a high category for an older smoker with severe risk factors', () => {
    const d = withDemographics({ age: 75, sex: 'male' });
    d.smokingHistory.smokingStatus = 'current';
    d.bloodPressure = { ...d.bloodPressure, systolicBp: 184, onBpTreatment: 'no' };
    d.cholesterol = {
      ...d.cholesterol,
      totalCholesterol: 312,
      hdlCholesterol: 30,
      cholesterolUnit: 'mgDl'
    };
    const r = calculateRisk(d);
    expect(r.tenYearRiskPercent).toBeGreaterThanOrEqual(20);
    expect(r.riskCategory).toBe('high');
  });

  it('treated blood pressure increases the risk versus untreated', () => {
    const base = withDemographics({ age: 60, sex: 'female' });
    base.smokingHistory.smokingStatus = 'never';
    base.cholesterol = {
      ...base.cholesterol,
      totalCholesterol: 240,
      hdlCholesterol: 45,
      cholesterolUnit: 'mgDl'
    };

    const untreated = structuredClone(base);
    untreated.bloodPressure = { ...untreated.bloodPressure, systolicBp: 150, onBpTreatment: 'no' };

    const treated = structuredClone(base);
    treated.bloodPressure = { ...treated.bloodPressure, systolicBp: 150, onBpTreatment: 'yes' };

    expect(calculateRisk(treated).tenYearRiskPercent).toBeGreaterThan(
      calculateRisk(untreated).tenYearRiskPercent ?? Infinity
    );
  });

  it('converts mmol/L cholesterol before scoring', () => {
    const mg = workedExample();
    mg.cholesterol = {
      ...mg.cholesterol,
      totalCholesterol: 6 * 38.67,
      hdlCholesterol: 38.67,
      cholesterolUnit: 'mgDl'
    };

    const mmol = workedExample();
    mmol.cholesterol = {
      ...mmol.cholesterol,
      totalCholesterol: 6,
      hdlCholesterol: 1,
      cholesterolUnit: 'mmolL'
    };

    expect(calculateRisk(mmol).tenYearRiskPercent).toBe(calculateRisk(mg).tenYearRiskPercent);
  });
});

describe('detectAdditionalFlags', () => {
  it('flags diabetes as an eligibility issue', () => {
    const d = withDemographics({ age: 60, sex: 'male' });
    d.medicalHistory.hasDiabetes = 'yes';
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-ELIG-003')).toBe(true);
  });

  it('flags a current smoker', () => {
    const d = withDemographics({ age: 60, sex: 'female' });
    d.smokingHistory.smokingStatus = 'current';
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-SMOKE-001')).toBe(true);
  });
});

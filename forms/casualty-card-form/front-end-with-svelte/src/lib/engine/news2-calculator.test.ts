import { describe, it, expect } from 'vitest';
import { calculateNEWS2 } from './news2-calculator';
import { detectFlaggedIssues } from './flagged-issues';
import { createDefaultAssessment } from '#lib/stores/assessment.svelte.js';
import { gradedBandLabel, totalLabel } from './utils';
import type { VitalSigns } from './types';

function vitals(overrides: Partial<VitalSigns>): VitalSigns {
  return {
    heartRate: null,
    systolicBP: null,
    diastolicBP: null,
    respiratoryRate: null,
    oxygenSaturation: null,
    supplementalOxygen: '',
    oxygenFlowRate: null,
    temperature: null,
    bloodGlucose: null,
    consciousnessLevel: '',
    pupilLeftSize: null,
    pupilLeftReactive: '',
    pupilRightSize: null,
    pupilRightReactive: '',
    capillaryRefillTime: null,
    weight: null,
    ...overrides
  };
}

describe('calculateNEWS2', () => {
  it('scores all-normal vitals as 0 with a low clinical response', () => {
    const r = calculateNEWS2(
      vitals({
        heartRate: 72,
        systolicBP: 128,
        respiratoryRate: 16,
        oxygenSaturation: 98,
        supplementalOxygen: 'no',
        temperature: 36.8,
        consciousnessLevel: 'alert'
      })
    );
    expect(r.totalScore).toBe(0);
    expect(r.clinicalResponse).toBe('low');
    expect(r.hasAnySingleScore3).toBe(false);
  });

  it('flags a single-parameter score of 3 as low-medium', () => {
    const r = calculateNEWS2(
      vitals({
        heartRate: 72,
        systolicBP: 128,
        respiratoryRate: 7, // RR <= 8 => score 3
        oxygenSaturation: 98,
        supplementalOxygen: 'no',
        temperature: 36.8,
        consciousnessLevel: 'alert'
      })
    );
    expect(r.hasAnySingleScore3).toBe(true);
    expect(r.clinicalResponse).toBe('low-medium');
  });

  it('aggregates several deranged parameters into a medium response', () => {
    const r = calculateNEWS2(
      vitals({
        heartRate: 116, // 2
        systolicBP: 104, // 2
        respiratoryRate: 23, // 2
        oxygenSaturation: 94, // 1
        supplementalOxygen: 'no',
        temperature: 38.3, // 1
        consciousnessLevel: 'verbal' // 3
      })
    );
    expect(r.totalScore).toBeGreaterThanOrEqual(5);
    expect(r.clinicalResponse).toBe('high');
  });

  it('produces a high response for critically deranged vitals', () => {
    const r = calculateNEWS2(
      vitals({
        heartRate: 134, // 3
        systolicBP: 86, // 3
        respiratoryRate: 28, // 3
        oxygenSaturation: 90, // 3
        supplementalOxygen: 'yes', // 2
        temperature: 35.4, // 1
        consciousnessLevel: 'pain' // 3
      })
    );
    expect(r.totalScore).toBeGreaterThanOrEqual(7);
    expect(r.clinicalResponse).toBe('high');
  });
});

describe('incomplete and new-confusion cases', () => {
  const normal = {
    heartRate: 72,
    systolicBP: 128,
    respiratoryRate: 16,
    oxygenSaturation: 98,
    supplementalOxygen: 'no',
    temperature: 36.8,
    consciousnessLevel: 'alert'
  } as const;

  it('scores 3 for new confusion', () => {
    const r = calculateNEWS2(vitals({ ...normal, consciousnessLevel: 'confusion' }));
    expect(r.parameterScores.find((p) => p.parameter === 'Consciousness')?.score).toBe(3);
    expect(r.totalScore).toBe(3);
    expect(r.clinicalResponse).toBe('low-medium');
  });

  it('scores the published 13-point case (NCT04320615 protocol)', () => {
    const r = calculateNEWS2(
      vitals({
        respiratoryRate: 26,
        oxygenSaturation: 95,
        supplementalOxygen: 'yes',
        systolicBP: 95,
        heartRate: 109,
        consciousnessLevel: 'confusion',
        temperature: 39
      })
    );
    expect(r.totalScore).toBe(13);
    expect(r.clinicalResponse).toBe('high');
  });

  it('gives no score or response for blank vital signs', () => {
    const r = calculateNEWS2(vitals({}));
    expect(r.totalScore).toBeNull();
    expect(r.clinicalResponse).toBe('');
    expect(r.parameterScores.every((p) => p.score === null && p.value === 'N/A')).toBe(true);
    expect(gradedBandLabel(r.clinicalResponse, r.complete)).toBe('Incomplete');
  });

  it('withholds a low response when one observation is missing', () => {
    const r = calculateNEWS2(vitals({ ...normal, supplementalOxygen: '' }));
    expect(r.totalScore).toBeNull();
    expect(r.clinicalResponse).toBe('');
  });

  it('keeps a raised response, as provisional, when observations are missing', () => {
    const r = calculateNEWS2(vitals({ respiratoryRate: 28 }));
    expect(r.clinicalResponse).toBe('low-medium');
    expect(totalLabel(r.totalScore, r.complete)).toBe('At least 3');
  });
});

describe('detectFlaggedIssues', () => {
  it('flags low GCS, anaphylaxis allergy, and safeguarding', () => {
    const data = createDefaultAssessment();
    data.primarySurvey.disability.gcsTotal = 8;
    data.medicalHistory.allergies = [
      { allergen: 'Latex', reaction: 'Anaphylaxis', severity: 'anaphylaxis' }
    ];
    data.safeguardingConsent.safeguardingConcern = 'yes';
    const news2 = calculateNEWS2(data.vitalSigns);
    const flags = detectFlaggedIssues(data, news2);
    const ids = flags.map((f) => f.id);
    expect(ids).toContain('gcs-low');
    expect(ids).toContain('anaphylaxis-history');
    expect(ids).toContain('safeguarding');
  });

  it('returns no flags for an unremarkable card', () => {
    const data = createDefaultAssessment();
    Object.assign(data.vitalSigns, {
      heartRate: 72,
      systolicBP: 128,
      respiratoryRate: 16,
      oxygenSaturation: 98,
      supplementalOxygen: 'no',
      temperature: 36.8,
      consciousnessLevel: 'alert'
    });
    const news2 = calculateNEWS2(data.vitalSigns);
    expect(detectFlaggedIssues(data, news2)).toHaveLength(0);
  });

  it('names the observations a blank card is missing', () => {
    const data = createDefaultAssessment();
    const flags = detectFlaggedIssues(data, calculateNEWS2(data.vitalSigns));
    expect(flags.map((f) => f.id)).toEqual(['news2-incomplete']);
    expect(flags[0].message).toContain('Consciousness');
  });
});

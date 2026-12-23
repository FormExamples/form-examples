import { describe, it, expect } from 'vitest';
import { gradeSundowner, sumNPI } from './sundowner-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { createDefaultAssessment } from './defaults';
import { cmaiText, severityText } from './utils';
import type { AssessmentData } from './types';

/** Set every CMAI item to the same 1..7 score. */
function setAllCMAI(data: AssessmentData, score: number) {
  for (const id of Object.keys(data.behaviouralSymptoms.cmai)) {
    data.behaviouralSymptoms.cmai[id] = score;
  }
}

describe('Sundowner CMAI / NPI scoring', () => {
  it('gives no total and no band for a blank assessment', () => {
    const result = gradeSundowner(createDefaultAssessment());
    expect(result.cmaiScore).toBeNull();
    expect(result.npiScore).toBeNull();
    expect(result.severity).toBe('');
    expect(result.firedRules).toHaveLength(0);
    expect(severityText(result.severity, result.provisional)).toBe('Incomplete');
  });

  it('withholds the lowest band while one CMAI item is unanswered', () => {
    const data = createDefaultAssessment();
    setAllCMAI(data, 1);
    data.behaviouralSymptoms.cmai.cmai29 = 0;
    const result = gradeSundowner(data);
    expect(result.cmaiLowestTotal).toBe(29);
    expect(result.cmaiScore).toBeNull();
    expect(result.severity).toBe('');
  });

  it('shows a higher band as provisional once the answers reach it', () => {
    const data = createDefaultAssessment();
    for (let i = 1; i <= 9; i++) data.behaviouralSymptoms.cmai[`cmai0${i}`] = 5;
    const result = gradeSundowner(data); // 9 × 5 + 20 × 1 = 65
    expect(result.cmaiLowestTotal).toBe(65);
    expect(result.cmaiScore).toBeNull();
    expect(result.severity).toBe('moderate');
    expect(result.provisional).toBe(true);
    expect(cmaiText(result)).toBe('CMAI at least 65 / 203');
  });

  it('all items rated 2 → moderate band', () => {
    const data = createDefaultAssessment();
    setAllCMAI(data, 2); // 29 × 2 = 58
    const result = gradeSundowner(data);
    expect(result.cmaiScore).toBe(58);
    expect(result.cmaiAnsweredCount).toBe(29);
    expect(result.severity).toBe('moderate');
  });

  it('all items rated 3 → severe band', () => {
    const data = createDefaultAssessment();
    setAllCMAI(data, 3); // 29 × 3 = 87
    expect(gradeSundowner(data).severity).toBe('severe');
  });

  it('all items rated 5 → critical band', () => {
    const data = createDefaultAssessment();
    setAllCMAI(data, 5); // 29 × 5 = 145
    expect(gradeSundowner(data).severity).toBe('critical');
  });

  it('sums NPI domains as frequency × severity', () => {
    const data = createDefaultAssessment();
    for (const d of Object.values(data.behaviouralSymptoms.npi)) d.present = 'no';
    data.behaviouralSymptoms.npi.sleep = { present: 'yes', frequency: 4, severity: 3 }; // 12
    data.behaviouralSymptoms.npi.agitationAggression = {
      present: 'yes',
      frequency: 3,
      severity: 2
    }; // 6
    const npi = sumNPI(data);
    expect(npi.total).toBe(18);
    expect(npi.answered).toBe(12);
    expect(gradeSundowner(data).npiScore).toBe(18);
  });

  it('gives no NPI total while a domain is unanswered or only half rated', () => {
    const data = createDefaultAssessment();
    for (const d of Object.values(data.behaviouralSymptoms.npi)) d.present = 'no';
    data.behaviouralSymptoms.npi.sleep = { present: 'yes', frequency: 4, severity: 0 };
    const result = gradeSundowner(data);
    expect(result.npiAnsweredCount).toBe(11);
    expect(result.npiScore).toBeNull();
  });
});

describe('Sundowner flagged-issue detection', () => {
  it('flags only the unanswered items for a blank assessment', () => {
    expect(detectAdditionalFlags(createDefaultAssessment()).map((f) => f.id)).toEqual([
      'FLAG-INCOMPLETE-001'
    ]);
  });

  it('flags aggressive behaviour (CMAI item rated ≥ 4)', () => {
    const data = createDefaultAssessment();
    data.behaviouralSymptoms.cmai.cmai07 = 5; // hitting
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-AGGRESSION-001')).toBe(true);
  });

  it('flags prior delirium history as high priority', () => {
    const data = createDefaultAssessment();
    data.cognitiveStatus.priorDeliriumHistory = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-DELIRIUM-001' && f.priority === 'high')).toBe(true);
  });

  it('flags severe carer strain', () => {
    const data = createDefaultAssessment();
    data.carerImpact.carerStrainLevel = 'severe';
    expect(detectAdditionalFlags(data).some((f) => f.id === 'FLAG-CARER-001')).toBe(true);
  });

  it('flags environmental contributors at low priority', () => {
    const data = createDefaultAssessment();
    data.environmentalAssessment.adequateDaylight = 'no';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-ENV-001' && f.priority === 'low')).toBe(true);
  });

  it('sorts flags high → medium → low', () => {
    const data = createDefaultAssessment();
    data.cognitiveStatus.priorDeliriumHistory = 'yes'; // high
    data.triggerIdentification.infection = 'yes'; // medium
    data.environmentalAssessment.excessiveNoise = 'yes'; // low
    const order = { high: 0, medium: 1, low: 2 };
    const priorities = detectAdditionalFlags(data).map((f) => f.priority);
    const sorted = [...priorities].sort((a, b) => order[a] - order[b]);
    expect(priorities).toEqual(sorted);
  });

  it('produces unique flag ids', () => {
    const data = createDefaultAssessment();
    data.cognitiveStatus.priorDeliriumHistory = 'yes';
    data.behaviouralSymptoms.cmai.cmai07 = 5;
    data.medicationReview.antipsychoticUse = 'yes';
    const ids = detectAdditionalFlags(data).map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

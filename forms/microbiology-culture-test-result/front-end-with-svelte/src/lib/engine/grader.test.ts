import { describe, it, expect } from 'vitest';
import { calculateGrade } from './grader';
import { detectFlags } from './flagged-issues';
import type { MicrobiologyCultureResult } from './types';

/** A fully-completed, normal (no-growth) microbiology report fixture. */
function createNormalResult(): MicrobiologyCultureResult {
  return {
    reportingClinician: 'Dr A Microbiologist',
    originatingRequestReference: 'REQ-2001',
    reportStatus: 'final',
    performedDate: '2026-06-01',
    reportedDate: '2026-06-02',
    specimenType: 'urine',
    specimenSiteDetail: 'Midstream urine',
    specimenCondition: 'satisfactory',
    clinicalHistory: 'Dysuria; query urinary tract infection.',
    gramStainResult: 'No organisms seen.',
    cultureResult: 'no-growth',
    organismIsolated: '',
    secondOrganismIsolated: '',
    colonyCount: '<10,000 CFU/mL',
    // Genuinely blank, not a placeholder: a no-growth culture has no
    // isolated organism to test sensitivity against, and this must still
    // count as a complete report (R-COMP-SENSITIVITIES-01).
    antibioticSensitivities: '',
    resistanceMrsa: false,
    resistanceEsbl: false,
    resistanceCpe: false,
    cDifficileToxin: 'not-tested',
    acidFastBacilli: 'not-tested',
    pcrResult: '',
    criticalOrganism: false,
    findingsNarrative: 'No significant bacterial growth after 24 hours incubation.',
    impression: 'No evidence of urinary tract infection.',
    reportingCategory: '',
    recommendedFollowUp: 'No follow-up required.',
    criticalResultCommunicated: false,
    reportedTo: '',
    clinicianNotes: '',
    signed: true
  };
}

/** An abnormal report fixture: significant growth, no critical organism. */
function createAbnormalResult(): MicrobiologyCultureResult {
  return {
    ...createNormalResult(),
    cultureResult: 'significant-growth',
    organismIsolated: 'Escherichia coli',
    colonyCount: '>100,000 CFU/mL',
    antibioticSensitivities: 'Sensitive: nitrofurantoin, trimethoprim. Resistant: amoxicillin.',
    findingsNarrative: 'Pure growth of E. coli >100,000 CFU/mL.',
    impression: 'E. coli urinary tract infection; treat per sensitivities.',
    recommendedFollowUp: 'Treat per sensitivities; repeat if symptoms persist.'
  };
}

/** A critical report fixture: positive blood culture. */
function createCriticalResult(): MicrobiologyCultureResult {
  return {
    ...createNormalResult(),
    specimenType: 'blood-culture',
    specimenSiteDetail: 'Peripheral blood culture set',
    clinicalHistory: 'Pyrexia, rigors; query sepsis.',
    gramStainResult: 'Gram-positive cocci in clusters.',
    cultureResult: 'positive',
    organismIsolated: 'Staphylococcus aureus',
    colonyCount: 'N/A',
    antibioticSensitivities: 'Sensitive: flucloxacillin.',
    findingsNarrative: 'Staphylococcus aureus isolated from blood culture.',
    impression: 'Staphylococcus aureus bacteraemia.',
    recommendedFollowUp: 'Urgent infection review; repeat blood cultures.',
    criticalResultCommunicated: false,
    reportedTo: ''
  };
}

describe('Microbiology culture four-axis grading engine', () => {
  it('grades a normal, complete (no-growth) report', () => {
    const g = calculateGrade(createNormalResult());
    expect(g.resultClassification).toBe('normal');
    expect(g.abnormalitySeverity).toBe('none');
    expect(g.reportCompletenessPercent).toBe(100);
    expect(g.followUpUrgency).toBe('routine');
    expect(g.recommendation).toBe('no-action');
    expect(g.flags).toHaveLength(0);
    expect(g.firedRules.some((r) => r.ruleId === 'R-CLASS-NORMAL-01')).toBe(true);
  });

  it('grades an abnormal report with significant growth', () => {
    const g = calculateGrade(createAbnormalResult());
    expect(g.resultClassification).toBe('abnormal');
    expect(g.abnormalitySeverity).toBe('moderate');
    expect(g.followUpUrgency).toBe('recommended');
    expect(g.recommendation).toBe('further-testing');
    expect(g.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-01')).toBe(true);
    expect(g.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01')).toBe(true);
  });

  it('auto-escalates a positive blood culture to critical-alert regardless of other axes', () => {
    const g = calculateGrade(createCriticalResult());
    expect(g.resultClassification).toBe('critical');
    expect(g.abnormalitySeverity).toBe('major');
    expect(g.followUpUrgency).toBe('critical-alert');
    expect(g.targetTimeframe).toBe('immediate');
    expect(g.recommendation).toBe('urgent-review');
    // The auto-escalation invariant rule fired.
    expect(g.firedRules.some((r) => r.ruleId === 'R-FU-CRITICAL-01')).toBe(true);
    // The critical-result-alert flag is raised.
    expect(g.flags.some((f) => f.category === 'critical-result-alert')).toBe(true);
  });

  it('auto-escalates a CPE-positive isolate to critical-alert and major severity', () => {
    const r = createAbnormalResult();
    r.resistanceCpe = true;
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('critical');
    expect(g.abnormalitySeverity).toBe('major');
    expect(g.followUpUrgency).toBe('critical-alert');
    expect(g.recommendation).toBe('urgent-review');
    expect(g.firedRules.some((rule) => rule.ruleId === 'R-SEV-MAJOR-01')).toBe(true);
  });

  it('grades a resistant (MRSA) significant culture as major and urgent', () => {
    const r = createAbnormalResult();
    r.organismIsolated = 'Staphylococcus aureus';
    r.resistanceMrsa = true;
    const g = calculateGrade(r);
    expect(g.abnormalitySeverity).toBe('major');
    expect(g.followUpUrgency).toBe('urgent');
    expect(g.recommendation).toBe('specialist-referral');
    expect(g.firedRules.some((rule) => rule.ruleId === 'R-SEV-MAJOR-02')).toBe(true);
  });

  it('classifies an insufficient specimen as inconclusive and withholds severity', () => {
    const r = createNormalResult();
    r.specimenCondition = 'insufficient';
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('inconclusive');
    expect(g.abnormalitySeverity).toBe('');
    expect(g.reportingCategory).toBe('indeterminate');
    expect(g.followUpUrgency).toBe('recommended');
    expect(g.recommendation).toBe('further-testing');
  });

  it('computes partial completeness when sections are missing', () => {
    const r = createNormalResult();
    r.clinicalHistory = '';
    r.specimenType = '';
    const g = calculateGrade(r);
    // 3 of 5 sections present.
    expect(g.reportCompletenessPercent).toBe(60);
    expect(g.firedRules.some((rule) => rule.ruleId === 'R-COMP-HISTORY-01')).toBe(true);
  });

  it('does not penalise a no-growth culture for having no antibiotic sensitivities', () => {
    // A no-growth culture has no isolated organism to test for sensitivity
    // against; R-COMP-SENSITIVITIES-01 (which fires when a section is
    // MISSING) must not fire here, and completeness must not be capped
    // below 100% just because that field is blank.
    const r = createNormalResult();
    expect(r.cultureResult).toBe('no-growth');
    expect(r.antibioticSensitivities).toBe('');
    const g = calculateGrade(r);
    expect(g.reportCompletenessPercent).toBe(100);
    expect(g.firedRules.some((rule) => rule.ruleId === 'R-COMP-SENSITIVITIES-01')).toBe(false);
  });

  it('still penalises missing antibiotic sensitivities for a significant-growth culture', () => {
    const r = createAbnormalResult();
    r.antibioticSensitivities = '';
    const g = calculateGrade(r);
    // 4 of 5 sections present; R-COMP-SENSITIVITIES-01 fires because this
    // is a significant-growth culture, not a no-growth one.
    expect(g.reportCompletenessPercent).toBe(80);
    expect(g.firedRules.some((rule) => rule.ruleId === 'R-COMP-SENSITIVITIES-01')).toBe(true);
  });

  it('grades a positive C. difficile toxin as moderate with recommended follow-up', () => {
    const r = createNormalResult();
    r.specimenType = 'stool';
    r.cDifficileToxin = 'positive';
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('abnormal');
    expect(g.abnormalitySeverity).toBe('moderate');
    expect(g.followUpUrgency).toBe('recommended');
    expect(g.recommendation).toBe('further-testing');
  });

  it('produces stable, unique rule IDs', () => {
    const g = calculateGrade(createCriticalResult());
    const ids = g.firedRules.map((r) => r.ruleId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Microbiology culture flag detection', () => {
  it('flags a critical result not yet communicated', () => {
    const flags = detectFlags(createCriticalResult());
    expect(flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-001')).toBe(true);
    expect(flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-002')).toBe(true);
  });

  it('flags a missing impression', () => {
    const r = createNormalResult();
    r.impression = '';
    const flags = detectFlags(r);
    expect(flags.some((f) => f.category === 'missing-impression')).toBe(true);
  });

  it('flags a positive culture with no recorded sensitivities', () => {
    const r = createAbnormalResult();
    r.antibioticSensitivities = '';
    const flags = detectFlags(r);
    expect(flags.some((f) => f.category === 'missing-measurement')).toBe(true);
  });

  it('sorts flags high → medium → low', () => {
    const flags = detectFlags(createCriticalResult());
    const order = { high: 0, medium: 1, low: 2 } as const;
    const priorities = flags.map((f) => f.priority);
    const sorted = [...priorities].sort((x, y) => order[x] - order[y]);
    expect(priorities).toEqual(sorted);
  });

  it('returns no flags for a normal complete report', () => {
    const flags = detectFlags(createNormalResult());
    expect(flags).toHaveLength(0);
  });
});

describe('while the report is incomplete', () => {
  // Every answer blank, as when the form opens.
  const blankOf = (value: unknown) =>
    typeof value === 'boolean' ? false : typeof value === 'string' ? '' : null;
  const blank = Object.fromEntries(
    Object.entries(createNormalResult()).map(([key, value]) => [key, blankOf(value)])
  ) as unknown as MicrobiologyCultureResult;
  const incompleteFlag = (r: MicrobiologyCultureResult) =>
    detectFlags(r).find((f) => f.flagId === 'F-INCOMPLETE-REPORT-001');

  it('gives a blank report no result on any axis', () => {
    const g = calculateGrade(blank);
    expect(g.resultClassification).toBe('');
    expect(g.abnormalitySeverity).toBe('');
    expect(g.reportingCategory).toBe('');
    expect(g.followUpUrgency).toBe('');
    expect(g.targetTimeframe).toBe('');
    expect(g.recommendedAction).toBe('');
    expect(g.recommendation).toBe('');
    expect(incompleteFlag(blank)?.priority).toBe('medium');
  });

  it.each<[string, Partial<MicrobiologyCultureResult>]>([
    ['specimen type', { specimenType: '' }],
    ['specimen condition', { specimenCondition: '' }],
    ['culture result', { cultureResult: '' }],
    ['findings narrative', { findingsNarrative: '' }],
    ['impression', { impression: '' }]
  ])('withholds a normal result without: %s', (item, change) => {
    const r = { ...createNormalResult(), ...change };
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('');
    expect(g.followUpUrgency).toBe('');
    expect(g.recommendation).toBe('');
    expect(incompleteFlag(r)?.description).toBe(`Report incomplete. Not recorded: ${item}.`);
  });

  it('still reports an abnormal finding, and flags the missing impression', () => {
    const r = { ...createAbnormalResult(), impression: '' };
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('abnormal');
    expect(g.abnormalitySeverity).toMatch(/minor|moderate|major/);
    expect(g.recommendation).not.toBe('');
    expect(incompleteFlag(r)?.description).toContain('impression');
  });

  it('calls an unfit specimen inconclusive, but keeps the severity of what it showed', () => {
    const r: MicrobiologyCultureResult = {
      ...createAbnormalResult(),
      specimenCondition: 'contaminated',
      impression: ''
    };
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('inconclusive');
    expect(g.abnormalitySeverity).toMatch(/minor|moderate|major/);
  });

  it('raises no incomplete flag on a complete normal report', () => {
    expect(calculateGrade(createNormalResult()).resultClassification).toBe('normal');
    expect(incompleteFlag(createNormalResult())).toBeUndefined();
  });
});

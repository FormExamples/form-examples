import { describe, it, expect } from 'vitest';
import { calculateGrade } from './grader';
import { detectFlags } from './flagged-issues';
import type { HolterMonitorResult } from './types';

/** A fully-completed, normal Holter report fixture. */
function createNormalResult(): HolterMonitorResult {
  return {
    reportingClinician: 'Dr A Cardiologist',
    originatingRequestReference: 'REQ-1001',
    reportStatus: 'final',
    monitorType: '24-hour',
    performedDate: '2026-06-01',
    reportedDate: '2026-06-01',
    recordingDurationHours: 24,
    analysedPercent: 98,
    clinicalHistory: 'Palpitations; exclude paroxysmal arrhythmia.',
    comparisonWithPrevious: 'No prior ambulatory ECG available for comparison.',
    predominantRhythm: 'sinus',
    meanHeartRateBpm: 72,
    minimumHeartRateBpm: 48,
    maximumHeartRateBpm: 128,
    longestPauseSeconds: 1.2,
    ventricularEctopicPercent: 0.2,
    supraventricularEctopicPercent: 0.5,
    atrialFibrillationDetected: false,
    significantPauses: false,
    ventricularTachycardia: false,
    supraventricularTachycardia: false,
    highGradeAvBlock: false,
    symptomRhythmCorrelation: false,
    normalStudy: true,
    findingsNarrative: 'Sinus rhythm throughout. Rare isolated ectopics. No significant pauses.',
    impression: 'Normal 24-hour ambulatory ECG. No arrhythmia to account for symptoms.',
    reportingCategory: '',
    recommendedFollowUp: 'No follow-up required.',
    criticalResultCommunicated: false,
    reportedTo: '',
    clinicianNotes: '',
    signed: true
  };
}

/** An abnormal Holter report fixture: AF with controlled rate, no critical finding. */
function createAbnormalResult(): HolterMonitorResult {
  return {
    ...createNormalResult(),
    predominantRhythm: 'atrial-fibrillation',
    maximumHeartRateBpm: 120,
    findingsNarrative: 'Atrial fibrillation throughout with a controlled ventricular response.',
    atrialFibrillationDetected: true,
    normalStudy: false,
    impression: 'Persistent atrial fibrillation with controlled ventricular rate.',
    recommendedFollowUp: 'Cardiology review for anticoagulation and rate control.'
  };
}

/** A critical Holter report fixture: ventricular tachycardia. */
function createCriticalResult(): HolterMonitorResult {
  return {
    ...createNormalResult(),
    clinicalHistory: 'Syncope; exclude malignant arrhythmia.',
    findingsNarrative: 'A run of non-sustained ventricular tachycardia at 180 bpm.',
    ventricularTachycardia: true,
    normalStudy: false,
    impression: 'Non-sustained ventricular tachycardia.',
    recommendedFollowUp: 'Immediate cardiology referral.',
    criticalResultCommunicated: false,
    reportedTo: ''
  };
}

describe('Holter monitor four-axis grading engine', () => {
  it('grades a normal, complete report', () => {
    const g = calculateGrade(createNormalResult());
    expect(g.resultClassification).toBe('normal');
    expect(g.abnormalitySeverity).toBe('none');
    expect(g.reportCompletenessPercent).toBe(100);
    expect(g.followUpUrgency).toBe('routine');
    expect(g.recommendation).toBe('no-action');
    expect(g.flags).toHaveLength(0);
    expect(g.firedRules.some((r) => r.ruleId === 'R-CLASS-NORMAL-01')).toBe(true);
  });

  it('grades an abnormal report with atrial fibrillation', () => {
    const g = calculateGrade(createAbnormalResult());
    expect(g.resultClassification).toBe('abnormal');
    expect(g.abnormalitySeverity).toBe('moderate');
    expect(g.followUpUrgency).toBe('recommended');
    expect(g.recommendation).toBe('further-monitoring');
    expect(g.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-01')).toBe(true);
    expect(g.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01')).toBe(true);
  });

  it('auto-escalates ventricular tachycardia to critical-alert regardless of other axes', () => {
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

  it('escalates a pause > 3 seconds to critical-alert', () => {
    const r = createNormalResult();
    r.longestPauseSeconds = 4.5;
    r.normalStudy = false;
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('critical');
    expect(g.abnormalitySeverity).toBe('major');
    expect(g.followUpUrgency).toBe('critical-alert');
    expect(g.firedRules.some((rule) => rule.ruleId === 'R-SEV-MAJOR-01')).toBe(true);
  });

  it('escalates high-grade AV block to critical-alert', () => {
    const r = createNormalResult();
    r.highGradeAvBlock = true;
    r.normalStudy = false;
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('critical');
    expect(g.followUpUrgency).toBe('critical-alert');
    expect(g.recommendation).toBe('urgent-review');
  });

  it('escalates fast atrial fibrillation to critical-alert', () => {
    const r = createNormalResult();
    r.atrialFibrillationDetected = true;
    r.maximumHeartRateBpm = 165;
    r.normalStudy = false;
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('critical');
    expect(g.followUpUrgency).toBe('critical-alert');
  });

  it('classifies a recording with < 50% analysed as inconclusive', () => {
    const r = createNormalResult();
    r.analysedPercent = 30;
    r.normalStudy = false;
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('inconclusive');
    expect(g.followUpUrgency).toBe('recommended');
    expect(g.recommendation).toBe('further-monitoring');
  });

  it('computes partial completeness when sections are missing', () => {
    const r = createNormalResult();
    r.clinicalHistory = '';
    r.predominantRhythm = '';
    const g = calculateGrade(r);
    // 3 of 5 sections present.
    expect(g.reportCompletenessPercent).toBe(60);
    expect(g.firedRules.some((rule) => rule.ruleId === 'R-COMP-HISTORY-01')).toBe(true);
  });

  it('grades a high ventricular ectopic burden as moderate with a recommended follow-up', () => {
    const r = createNormalResult();
    r.ventricularEctopicPercent = 15;
    r.normalStudy = false;
    const g = calculateGrade(r);
    expect(g.resultClassification).toBe('abnormal');
    expect(g.abnormalitySeverity).toBe('moderate');
    expect(g.followUpUrgency).toBe('recommended');
    expect(g.recommendation).toBe('further-monitoring');
  });

  it('produces stable, unique rule IDs', () => {
    const g = calculateGrade(createCriticalResult());
    const ids = g.firedRules.map((r) => r.ruleId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Holter monitor flag detection', () => {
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

  it('flags an inadequate recording', () => {
    const r = createNormalResult();
    r.analysedPercent = 40;
    const flags = detectFlags(r);
    expect(flags.some((f) => f.category === 'inadequate-recording')).toBe(true);
  });

  it('flags a missing mean heart rate measurement', () => {
    const r = createNormalResult();
    r.meanHeartRateBpm = null;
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

  it('flags unexpected-finding for a significant pause with no originating request, matching hasCriticalFinding', () => {
    // F-UNEXPECTED-FINDING-001 used to check only AF / VT / high-grade AV
    // block, so a critical pause finding with no request reference never
    // raised it, unlike every other route into hasCriticalFinding.
    const r = createNormalResult();
    r.originatingRequestReference = '';
    r.significantPauses = true;
    const flags = detectFlags(r);
    expect(flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001')).toBe(true);
  });

  it('does not flag unexpected-finding for a significant pause when a request reference is on file', () => {
    const r = createNormalResult();
    r.significantPauses = true;
    const flags = detectFlags(r);
    expect(flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001')).toBe(false);
  });
});

describe('while the report is incomplete', () => {
  // Every answer blank, as when the form opens.
  const blankOf = (value: unknown) =>
    typeof value === 'boolean' ? false : typeof value === 'string' ? '' : null;
  const blank = Object.fromEntries(
    Object.entries(createNormalResult()).map(([key, value]) => [key, blankOf(value)])
  ) as unknown as HolterMonitorResult;
  const incompleteFlag = (r: HolterMonitorResult) =>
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

  it.each<[string, Partial<HolterMonitorResult>]>([
    ['monitor type', { monitorType: '' }],
    ['percentage of recording analysed', { analysedPercent: null }],
    ['predominant rhythm', { predominantRhythm: '' }],
    ['mean heart rate', { meanHeartRateBpm: null }],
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

  it('raises no incomplete flag on a complete normal report', () => {
    expect(calculateGrade(createNormalResult()).resultClassification).toBe('normal');
    expect(incompleteFlag(createNormalResult())).toBeUndefined();
  });
});

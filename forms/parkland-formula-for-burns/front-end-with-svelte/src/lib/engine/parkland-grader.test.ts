import { describe, it, expect } from 'vitest';
import { calculateParkland, roundOne, computeHoursSinceInjury } from './parkland-grader';
import { detectFlaggedIssues } from './flagged-issues';
import { firstRateText, urineTargetText } from './result-text';
import type { AssessmentData } from './types';

/**
 * A blank assessment (mirrors the store's `createDefaultAssessment`). Defined
 * locally so the engine tests never import the store, which pulls in the
 * SvelteKit-only `$app/environment` module.
 */
function createDefaultAssessment(): AssessmentData {
  return {
    context: { clinicianName: '', clinicianRole: '', assessedAt: '', careSetting: '' },
    identification: { patientIdentifier: '', ageBand: '', sex: '' },
    weight: { weightKg: null },
    burn: { tbsaPercent: null, tbsaMethod: '' },
    injury: { injuryAt: '', injuryTimeKnown: '' },
    features: { inhalationSuspected: '', circumferentialOrDeep: '', mechanism: '' },
    note: { clinicalNote: '' }
  };
}

/** A fully-answered adult resuscitation case, assessed within the first 8 h. */
function createResuscitationPatient(): AssessmentData {
  const d = createDefaultAssessment();
  d.context = {
    clinicianName: 'Dr A. Khan',
    clinicianRole: 'doctor',
    assessedAt: '2026-06-20T11:00',
    careSetting: 'emergency-department'
  };
  d.identification = { patientIdentifier: 'ED-1001', ageBand: 'adult', sex: 'male' };
  d.weight.weightKg = 70;
  d.burn.tbsaPercent = 30;
  d.burn.tbsaMethod = 'rule-of-nines';
  // Injured two hours before assessment.
  d.injury = { injuryAt: '2026-06-20T09:00', injuryTimeKnown: 'known' };
  d.features = { inhalationSuspected: 'no', circumferentialOrDeep: 'no', mechanism: 'thermal' };
  return d;
}

describe('parkland-formula engine', () => {
  it('computes 70kg × 30% → 8400 mL total, 4200 mL per phase', () => {
    const d = createResuscitationPatient();
    const r = calculateParkland(d);
    // 4 × 70 × 30 = 8400
    expect(r.total24hVolumeMl).toBe(8400);
    expect(r.first8hVolumeMl).toBe(4200);
    expect(r.next16hVolumeMl).toBe(4200);
  });

  it('preserves the exact 8h/16h split as two equal halves of the total', () => {
    const r = calculateParkland(createResuscitationPatient());
    expect(r.first8hVolumeMl! + r.next16hVolumeMl!).toBe(r.total24hVolumeMl!);
    expect(r.first8hVolumeMl).toBe(r.next16hVolumeMl);
  });

  it('offsets the first-phase rate by hours already elapsed since injury', () => {
    // 2 h elapsed → 6 h of the first-8-h window remain → 4200 / 6 = 700 mL/h.
    const r = calculateParkland(createResuscitationPatient());
    expect(r.hoursSinceInjury).toBe(2);
    expect(r.remainingFirst8hHours).toBe(6);
    expect(r.first8hRateMlPerHour).toBe(700);
    // Second phase is always over a fixed 16 h → 4200 / 16 = 262.5 mL/h.
    expect(r.next16hRateMlPerHour).toBe(262.5);
    expect(r.status).toBe('planned');
  });

  it('returns a null first-phase rate when the injury is more than 8 h old (overdue)', () => {
    const d = createResuscitationPatient();
    // Injured 10 h before assessment → first-8-h window has passed.
    d.injury.injuryAt = '2026-06-20T01:00';
    const r = calculateParkland(d);
    expect(r.hoursSinceInjury).toBe(10);
    expect(r.remainingFirst8hHours).toBe(0);
    expect(r.first8hRateMlPerHour).toBeNull();
    // The 24 h total and phase volumes are unchanged.
    expect(r.total24hVolumeMl).toBe(8400);
    expect(r.next16hRateMlPerHour).toBe(262.5);
    expect(r.status).toBe('overdue');
    expect(r.flaggedIssues.some((f) => f.id === 'F-RESUSCITATION-OVERDUE-001')).toBe(true);
  });

  it('derives the adult 0.5–1.0 mL/kg/h urine-output target from weight', () => {
    const r = calculateParkland(createResuscitationPatient());
    expect(r.targetUrineOutputLowMlPerHour).toBe(35);
    expect(r.targetUrineOutputHighMlPerHour).toBe(70);
  });

  it('returns null volumes and an incomplete status when weight or %TBSA is missing', () => {
    const d = createResuscitationPatient();
    d.weight.weightKg = null;
    const r = calculateParkland(d);
    expect(r.total24hVolumeMl).toBeNull();
    expect(r.first8hVolumeMl).toBeNull();
    expect(r.first8hRateMlPerHour).toBeNull();
    expect(r.status).toBe('incomplete');
  });

  it.each(['injury', 'assessment'])('withholds the first-phase rate without the %s time', (t) => {
    const d = createResuscitationPatient();
    if (t === 'injury') d.injury.injuryAt = '';
    else d.context.assessedAt = '';
    const r = calculateParkland(d);
    expect(r.hoursSinceInjury).toBeNull();
    expect(r.remainingFirst8hHours).toBeNull();
    expect(r.first8hRateMlPerHour).toBeNull();
    expect(firstRateText(r)).toBe('Incomplete');
    expect(r.status).toBe('incomplete');
    // The volumes do not depend on the times.
    expect(r.total24hVolumeMl).toBe(8400);
    const flag = r.flaggedIssues.find((f) => f.id === 'F-INCOMPLETE-DATA-001');
    expect(flag?.description).toContain(`time of ${t}`);
  });

  it('withholds the rate when the assessment is before the injury', () => {
    const d = createResuscitationPatient();
    d.context.assessedAt = '2026-06-20T08:00';
    const r = calculateParkland(d);
    expect(r.first8hRateMlPerHour).toBeNull();
    expect(r.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-DATA-001')).toBe(true);
  });

  it('uses a 1.0 mL/kg/h urine-output target for a child', () => {
    const d = createResuscitationPatient();
    d.identification.ageBand = 'child';
    d.weight.weightKg = 18;
    const r = calculateParkland(d);
    expect(r.targetUrineOutputLowMlPerHour).toBe(18);
    expect(r.targetUrineOutputHighMlPerHour).toBe(18);
    expect(urineTargetText(r, 'child')).toBe('18 mL/h (1.0 mL/kg/h)');
  });

  it('withholds the urine-output target when the age band is blank', () => {
    const d = createResuscitationPatient();
    d.identification.ageBand = '';
    const r = calculateParkland(d);
    expect(r.targetUrineOutputLowMlPerHour).toBeNull();
    expect(urineTargetText(r, '')).toBe('Incomplete');
  });

  it('raises the overdue flag at exactly 8 h, when the window closes', () => {
    const d = createResuscitationPatient();
    d.injury.injuryAt = '2026-06-20T03:00';
    const r = calculateParkland(d);
    expect(r.status).toBe('overdue');
    expect(r.flaggedIssues.some((f) => f.id === 'F-RESUSCITATION-OVERDUE-001')).toBe(true);
  });

  it('rounds to one decimal place and rejects times that are out of order', () => {
    expect(roundOne(262.55)).toBe(262.6);
    expect(roundOne(null)).toBeNull();
    expect(computeHoursSinceInjury('2026-06-20T09:00', '2026-06-20T08:00')).toBeNull();
    expect(computeHoursSinceInjury('', '2026-06-20T08:00')).toBeNull();
  });
});

describe('parkland flagged-issue detection', () => {
  it('raises the incomplete-assessment flag when an input is missing', () => {
    const d = createDefaultAssessment();
    const flags = detectFlaggedIssues(d, { total24hVolumeMl: null, hoursSinceInjury: null });
    expect(flags.some((f) => f.id === 'F-INCOMPLETE-DATA-001')).toBe(true);
  });

  it.each([
    ['adult', 2.9, false],
    ['adult', 3, true],
    ['child', 1.9, false],
    ['child', 2, true],
    ['', 2, true]
  ] as const)('referral: age band "%s", %s%% TBSA -> %s', (ageBand, tbsa, expected) => {
    const d = createResuscitationPatient();
    d.identification.ageBand = ageBand;
    d.burn.tbsaPercent = tbsa;
    const ids = calculateParkland(d).flaggedIssues.map((f) => f.id);
    expect(ids.includes('F-MAJOR-BURN-REFERRAL-001')).toBe(expected);
    // Below the size at which formal resuscitation starts, the plan says so.
    expect(ids).toContain('F-BELOW-FLUID-THRESHOLD-001');
  });

  it.each([
    ['adult', 14.9, false],
    ['adult', 15, true],
    ['child', 9.9, false],
    ['child', 10, true]
  ] as const)('formal resuscitation: %s, %s%% TBSA -> %s', (ageBand, tbsa, expected) => {
    const d = createResuscitationPatient();
    d.identification.ageBand = ageBand;
    d.burn.tbsaPercent = tbsa;
    const ids = calculateParkland(d).flaggedIssues.map((f) => f.id);
    expect(ids.includes('F-RESUSCITATION-INDICATED-001')).toBe(expected);
    expect(ids.includes('F-BELOW-FLUID-THRESHOLD-001')).toBe(!expected);
  });

  it('refers a circumferential burn of any size', () => {
    const d = createResuscitationPatient();
    d.burn.tbsaPercent = 1;
    d.features.circumferentialOrDeep = 'yes';
    const ids = calculateParkland(d).flaggedIssues.map((f) => f.id);
    expect(ids).toContain('F-MAJOR-BURN-REFERRAL-001');
  });

  it('raises inhalation, escharotomy and special-mechanism flags from features', () => {
    const d = createResuscitationPatient();
    d.features = {
      inhalationSuspected: 'yes',
      circumferentialOrDeep: 'yes',
      mechanism: 'electrical'
    };
    const flags = detectFlaggedIssues(d, { total24hVolumeMl: 8400, hoursSinceInjury: 2 });
    expect(flags.some((f) => f.id === 'F-INHALATION-AIRWAY-001')).toBe(true);
    expect(flags.some((f) => f.id === 'F-ESCHAROTOMY-RISK-001')).toBe(true);
    expect(flags.some((f) => f.id === 'F-SPECIAL-MECHANISM-001')).toBe(true);
  });

  it('always raises the titrate-to-urine-output flag when a plan is produced', () => {
    const flags = detectFlaggedIssues(createResuscitationPatient(), {
      total24hVolumeMl: 8400,
      hoursSinceInjury: 2
    });
    expect(flags.some((f) => f.id === 'F-TITRATE-URINE-OUTPUT-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const d = createResuscitationPatient();
    d.features.inhalationSuspected = 'yes';
    const flags = detectFlaggedIssues(d, { total24hVolumeMl: 8400, hoursSinceInjury: 10 });
    const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
    const priorities = flags.map((f) => f.priority);
    const sorted = [...priorities].sort((a, b) => order[a] - order[b]);
    expect(priorities).toEqual(sorted);
  });
});

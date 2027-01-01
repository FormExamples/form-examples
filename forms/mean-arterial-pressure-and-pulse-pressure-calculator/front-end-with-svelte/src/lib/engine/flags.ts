import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    mapMmHg: number | null;
    shockIndex: number | null;
    mapExact: number | null;
    impossible: boolean;
    hypotension: boolean;
    severeHypertension: boolean;
    narrowPulse: boolean;
    sbp: number | null;
    dbp: number | null;
    pulsePressure: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.impossible) {
    flags.push({
      id: 'F-HD-INPUT-001',
      category: 'other',
      priority: 'high',
      description: `Diastolic ${ev.dbp} mmHg is not below systolic ${ev.sbp} mmHg: the readings are impossible or swapped.`,
      suggestedAction: 'Repeat the blood pressure and correct the entries before any decision.'
    });
  }
  if (ev.hypotension) {
    flags.push({
      id: 'F-HD-HYPOTENSION-001',
      category: 'other',
      priority: 'high',
      description: `Hypotension: systolic BP ${ev.sbp} mmHg is below 90 mmHg.`,
      suggestedAction: 'Assess immediately, repeat observations and escalate.'
    });
  }
  if (ev.severeHypertension) {
    flags.push({
      id: 'F-HD-HYPERTENSION-001',
      category: 'other',
      priority: 'high',
      description: `Severe hypertension: ${ev.sbp ?? '?'}/${ev.dbp ?? '?'} mmHg (systolic 180 or more, or diastolic 120 or more).`,
      suggestedAction: 'Repeat the reading and assess for hypertensive emergency (NICE NG136).'
    });
  }
  if (ev.narrowPulse && !ev.impossible) {
    flags.push({
      id: 'F-HD-PP-001',
      category: 'other',
      priority: 'medium',
      description: `Narrow pulse pressure ${ev.pulsePressure} mmHg (below a quarter of systolic).`,
      suggestedAction: 'Consider hypovolaemia, tamponade, aortic stenosis or measurement error.'
    });
  }
  if (ev.mapExact !== null && ev.mapExact < 65) {
    flags.push({
      id: 'F-HD-MAP-001',
      category: 'hypoperfusion-map-low',
      priority: 'high',
      description: `MAP ${ev.mapMmHg} mmHg (< 65 mmHg) — inadequate organ perfusion pressure (Surviving Sepsis Campaign vasopressor threshold).`,
      suggestedAction:
        'Initiate immediate resuscitation (balanced crystalloid bolus / haemorrhage control), check lactate, and prepare noradrenaline if fluid-refractory.'
    });
  }
  if (ev.shockIndex !== null && ev.shockIndex >= 0.9) {
    flags.push({
      id: 'F-HD-SI-001',
      category: 'occult-shock-alert',
      priority: 'high',
      description: `Elevated Shock Index (${ev.shockIndex} >= 0.90) — predicts occult hypovolaemic/haemorrhagic or septic shock even before hypotension.`,
      suggestedAction:
        'Escalate immediately to senior ED/ICU clinician, establish two large-bore IV lines, cross-match blood if bleeding, and check lactate.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing haemodynamic input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide systolic BP, diastolic BP, and heart rate.'
    });
  }
  return flags;
}

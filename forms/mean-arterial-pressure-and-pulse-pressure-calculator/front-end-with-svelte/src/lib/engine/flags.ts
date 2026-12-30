import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    mapMmHg: number | null;
    pulsePressure: number | null;
    shockIndex: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.mapMmHg !== null && ev.mapMmHg < 65) {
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

import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    ibwKg: number | null;
    adjBwKg: number | null;
    ardsVtMl: number | null;
    pctOverIbw: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.pctOverIbw !== null && ev.pctOverIbw >= 20) {
    flags.push({
      id: 'F-IBW-ADJ-001',
      category: 'adjusted-weight-dosing',
      priority: 'medium',
      description: `Actual weight is >= 20% above Ideal Body Weight (+${ev.pctOverIbw}%) — use Adjusted Body Weight (${ev.adjBwKg} kg) for aminoglycosides/dosing and PBW (${ev.ibwKg} kg -> ${ev.ardsVtMl} mL) for ventilation.`,
      suggestedAction:
        'Never set ventilator tidal volume from actual body weight in obese patients; use PBW (6 mL/kg).'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing IBW input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide height (cm), actual weight (kg), and biological sex.'
    });
  }
  return flags;
}

import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    ibwKg: number | null;
    adjBwKg: number | null;
    ardsVtMl: number | null;
    pctOverIbw: number | null;
    weightClass: string;
    shortStature: boolean;
    heightCm: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.weightClass === 'above') {
    flags.push({
      id: 'F-IBW-ADJ-001',
      category: 'adjusted-weight-dosing',
      priority: 'medium',
      description: `Actual weight is >= 20% above Ideal Body Weight (+${ev.pctOverIbw}%) — use Adjusted Body Weight (${ev.adjBwKg} kg) for aminoglycosides/dosing and PBW (${ev.ibwKg} kg -> ${ev.ardsVtMl} mL) for ventilation.`,
      suggestedAction:
        'Never set ventilator tidal volume from actual body weight in obese patients; use PBW (6 mL/kg).'
    });
  }
  if (ev.shortStature) {
    flags.push({
      id: 'F-IBW-HEIGHT-001',
      category: 'other',
      priority: 'medium',
      description: `Height ${ev.heightCm} cm is below 152.4 cm (5 ft), where the Devine equation starts: IBW/PBW, adjusted weight and tidal volume are an extrapolation.`,
      suggestedAction:
        'Confirm the measured height and unit, and check the dose and tidal volume against a short-stature or paediatric reference.'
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

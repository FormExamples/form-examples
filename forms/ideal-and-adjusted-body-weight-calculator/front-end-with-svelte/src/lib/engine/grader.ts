import type { AssessmentData, GradingResult } from './types.js';

import { evaluateBodyWeights } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateBodyWeights(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.ibwKg !== null && ev.pctOverIbw !== null && complete) {
    if (ev.weightClass === 'above') {
      riskBand = 'use-adjusted-body-weight';
      recommendedAction = `Actual weight exceeds IBW by +${ev.pctOverIbw}% — use Adjusted BW (${ev.adjBwKg} kg) for hydrophilic drug dosing and PBW (${ev.ibwKg} kg; 6 mL/kg = ${ev.ardsVtMl} mL) for mechanical ventilation.`;
    } else if (ev.weightClass === 'below') {
      riskBand = 'use-actual-body-weight-underweight';
      recommendedAction = `Actual weight is below IBW (${ev.pctOverIbw}%) — use Actual Body Weight for drug dosing and PBW (${ev.ibwKg} kg; 6 mL/kg = ${ev.ardsVtMl} mL) for ventilation.`;
    } else {
      riskBand = 'aligned-with-ibw';
      recommendedAction = `Actual weight aligns with Devine IBW (${ev.ibwKg} kg); ARDS lung-protective tidal volume (6 mL/kg PBW) = ${ev.ardsVtMl} mL.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.ibwKg,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

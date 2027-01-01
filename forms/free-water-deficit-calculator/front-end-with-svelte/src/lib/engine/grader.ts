import type { AssessmentData, GradingResult } from './types.js';

import { evaluateFreeWater } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateFreeWater(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.currentNa !== null && ev.currentNa < 135) {
    recommendedAction = `Hyponatraemia (Na+ ${ev.currentNa} mmol/L) — a free-water deficit does not apply. Do not give free water on the basis of this calculator; assess volume status and manage the hyponatraemia.`;
  } else if (ev.deficitL !== null && ev.currentNa !== null) {
    if (ev.currentNa >= 155) {
      riskBand = 'severe-hypernatraemia';
      recommendedAction = `Severe hypernatraemia (Na+ ${ev.currentNa} mmol/L; deficit ${ev.deficitL} L) — restore intravascular volume with 0.9% NaCl first if shock, then replace free water slowly (<= 8–10 mmol/L per 24h) with 4–6 hourly Na+ checks.`;
    } else if (ev.currentNa > 145) {
      riskBand = 'mild-moderate-hypernatraemia';
      recommendedAction = `Hypernatraemia (Na+ ${ev.currentNa} mmol/L; deficit ${ev.deficitL} L) — encourage oral/enteral free water or 5% dextrose over 24–48 hours and address underlying free-water loss.`;
    } else if (complete) {
      riskBand = 'no-free-water-deficit';
      recommendedAction =
        'Serum sodium <= 145 mmol/L — no hypernatraemic free-water deficit calculated.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.deficitL,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

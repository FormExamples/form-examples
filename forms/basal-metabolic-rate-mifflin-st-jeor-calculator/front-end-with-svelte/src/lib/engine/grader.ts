import type { AssessmentData, GradingResult } from './types.js';

import { evaluateBmr } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateBmr(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.tdee !== null && ev.bmr !== null && complete) {
    if (ev.tdee >= 2800) {
      riskBand = 'high-energy-requirement';
      recommendedAction = `Estimated TDEE = ${ev.tdee} kcal/day (BMR ${ev.bmr} kcal/day) — high energy demand; ensure adequate protein (1.2–1.6 g/kg) and hydration.`;
    } else if (ev.tdee >= 1800) {
      riskBand = 'standard-energy-requirement';
      recommendedAction = `Estimated TDEE = ${ev.tdee} kcal/day (BMR ${ev.bmr} kcal/day) — maintenance energy target; adjust by +/- 300–500 kcal/day for individualized weight goals.`;
    } else {
      riskBand = 'low-energy-requirement';
      recommendedAction = `Estimated TDEE = ${ev.tdee} kcal/day (BMR ${ev.bmr} kcal/day) — prioritize nutrient-dense protein and micronutrient adequacy without falling below BMR.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.tdee,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

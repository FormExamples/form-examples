import type { AssessmentData, GradingResult } from './types.js';

import { evaluateMidParentalHeight } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateMidParentalHeight(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.targetCm !== null && complete) {
    if (ev.targetCm < 150 || ev.targetCm > 195) {
      riskBand = 'extreme-familial-target-range';
      recommendedAction = `Genetic target height = ${ev.targetCm} cm (95% range ${ev.lowCm}–${ev.highCm} cm) — extreme familial stature; correlate with child's growth velocity and consider paediatric endocrinology review if crossing >= 2 centile lines.`;
    } else {
      riskBand = 'standard-genetic-target-range';
      recommendedAction = `Genetic target height = ${ev.targetCm} cm (95% range ${ev.lowCm}–${ev.highCm} cm) — compare child's current height centile against this mid-parental target band.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.targetCm,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

import type { AssessmentData, GradingResult } from './types.js';

import { evaluateUkeld } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateUkeld(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.ukeld !== null) {
    if (ev.ukeld >= 60) {
      riskBand = 'high-mortality-urgent-transplant';
      recommendedAction = `Very high UKELD (${ev.ukeld} >= 60; ~50% 1-year mortality) — urgent Liver Transplant Centre liaison and inpatient decompensated-cirrhosis bundle.`;
    } else if (ev.ukeld >= 49) {
      riskBand = 'meets-nhsbt-listing-threshold';
      recommendedAction = `UKELD ${ev.ukeld} (49–59; meets NHSBT minimal listing threshold >= 49) — refer for formal UK liver transplant evaluation.`;
    } else if (complete) {
      riskBand = 'below-listing-threshold';
      recommendedAction = `UKELD ${ev.ukeld} (< 49) — below NHSBT chronic-liver-failure listing threshold (note variant syndromes such as HCC or intractable pruritus may still qualify); optimize cirrhosis care.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.ukeld,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

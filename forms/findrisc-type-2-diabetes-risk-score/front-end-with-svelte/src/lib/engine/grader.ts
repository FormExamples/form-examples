import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 21) {
    riskBand = 'very-high-risk';
    recommendedAction =
      'Very high 10-year T2DM risk (~50%) \u2014 order diagnostic HbA1c / fasting plasma glucose promptly and refer to intensive diabetes prevention programme.';
  } else if (ev.totalScore >= 15) {
    riskBand = 'high-risk';
    recommendedAction =
      'High 10-year T2DM risk (~33%) \u2014 check HbA1c / fasting glucose and enrol in NHS Diabetes Prevention Programme (lifestyle + weight intervention).';
  } else if (ev.totalScore >= 12) {
    riskBand = 'moderate-risk';
    recommendedAction =
      'Moderate 10-year T2DM risk (~17%) \u2014 offer structured lifestyle counselling and consider HbA1c screening.';
  } else if (ev.totalScore >= 7) {
    riskBand = 'slightly-elevated';
    recommendedAction =
      'Slightly elevated 10-year T2DM risk (~4%) \u2014 encourage physical activity, healthy diet, and repeat screening in 3\u20135 years.';
  } else if (complete) {
    riskBand = 'low-risk';
    recommendedAction =
      'Low 10-year T2DM risk (~1%) \u2014 reinforce healthy lifestyle and routine periodic health checks.';
  }
  const score = !complete && riskBand === '' ? null : ev.totalScore;
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

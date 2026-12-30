import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 51) {
    riskBand = 'good-wellbeing';
    recommendedAction =
      'Good subjective wellbeing (>50%) \u2014 continue routine wellbeing support and periodic check-ins.';
  } else if (complete && ev.totalScore >= 29) {
    riskBand = 'reduced-wellbeing-screen';
    recommendedAction =
      'Reduced wellbeing (29\u201350%) \u2014 explore psychosocial stressors, sleep, and mood; screen for depression (PHQ-9) if persistent.';
  } else if (complete) {
    riskBand = 'likely-depression-screen';
    recommendedAction =
      'Low wellbeing (<=28%) \u2014 positive screen for likely clinical depression; conduct full depression/suicide risk assessment (PHQ-9 / C-SSRS) and clinical review.';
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

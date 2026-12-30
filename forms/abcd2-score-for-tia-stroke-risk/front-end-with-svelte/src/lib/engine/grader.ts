import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 6) {
    riskBand = 'high-risk';
    recommendedAction =
      'High 2-day stroke risk (~8.1%) \u2014 urgent specialist stroke assessment within 24 hours, immediate antiplatelet (aspirin 300 mg unless contraindicated), and urgent vascular imaging.';
  } else if (ev.totalScore >= 4) {
    riskBand = 'moderate-risk';
    recommendedAction =
      'Moderate 2-day stroke risk (~4.1%) \u2014 specialist stroke clinic review within 24 hours and secondary prevention.';
  } else if (complete) {
    riskBand = 'low-risk';
    recommendedAction =
      'Lower 2-day stroke risk (~1.0%) \u2014 note NICE NG128 advises specialist assessment within 24 hours for ALL suspected TIAs regardless of ABCD2 score.';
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

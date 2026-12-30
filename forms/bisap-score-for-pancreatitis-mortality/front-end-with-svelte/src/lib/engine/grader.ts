import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 3) {
    riskBand = 'high-mortality-risk';
    recommendedAction =
      'High in-hospital mortality risk (5\u201322%+) and severe pancreatitis \u2014 escalate urgently to HDU/ICU, aggressive monitored fluid resuscitation, and senior HPB/surgical care.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'moderate-risk';
    recommendedAction =
      'Increased risk of organ failure and mortality (~2%) \u2014 admit for close physiological monitoring, goal-directed IV fluids, and early reassessment.';
  } else if (complete) {
    riskBand = 'low-mortality-risk';
    recommendedAction =
      'Lower predicted in-hospital mortality (<1%) \u2014 admit for standard pancreatitis care (analgesia, fluids, aetiology work-up) and re-score if deteriorating.';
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

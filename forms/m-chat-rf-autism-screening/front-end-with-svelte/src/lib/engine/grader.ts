import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 8) {
    riskBand = 'high-risk';
    recommendedAction =
      'High risk (8\u201320) \u2014 bypass Follow-Up interview and refer immediately for diagnostic autism evaluation and early intervention services.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'medium-risk';
    recommendedAction =
      'Medium risk (3\u20137) \u2014 administer the structured M-CHAT-R/F Follow-Up interview for failed items; if follow-up score >=2, refer for diagnostic evaluation and early intervention.';
  } else if (complete) {
    riskBand = 'low-risk';
    recommendedAction =
      'Low risk (0\u20132) \u2014 no immediate action unless developmental surveillance raises concern; rescreen at 24 months if child is <24 months.';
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

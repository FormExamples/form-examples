import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'urgent-telephone-ukhsa-now';
    recommendedAction =
      'URGENT STATUTORY NOTIFICATION \u2014 telephone the local UKHSA Health Protection Team (HPT) IMMEDIATELY (within 24 hours, do NOT wait for laboratory confirmation), isolate patient, and follow up in writing within 3 days.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'written-notification-within-3-days';
    recommendedAction =
      'Statutory written notification required within 3 days under Health Protection (Notification) Regulations 2010 \u2014 submit via Report a Notifiable Disease (NOIDS) portal.';
  } else if (complete) {
    riskBand = 'not-statutorily-notifiable';
    recommendedAction =
      'Condition does not fall under UKHSA Schedule 1 statutory notification \u2014 manage clinically and escalate if an unusual outbreak or cluster emerges.';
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

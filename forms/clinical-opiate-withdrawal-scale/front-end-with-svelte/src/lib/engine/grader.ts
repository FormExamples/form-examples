import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 37) {
    riskBand = 'severe-withdrawal';
    recommendedAction =
      'Severe opioid withdrawal (>36) \u2014 urgent clinical review, initiate/escalate opioid agonist therapy (buprenorphine/methadone) and supportive IV fluids/antiemetics.';
  } else if (ev.totalScore >= 25) {
    riskBand = 'moderately-severe';
    recommendedAction =
      'Moderately severe opioid withdrawal (25\u201336) \u2014 prompt buprenorphine/methadone induction and symptomatic adjuncts, re-score in 1\u20132 hours.';
  } else if (ev.totalScore >= 13) {
    riskBand = 'moderate-withdrawal';
    recommendedAction =
      'Moderate opioid withdrawal (13\u201324) \u2014 appropriate threshold for buprenorphine induction (low risk of precipitated withdrawal) and symptomatic care.';
  } else if (ev.totalScore >= 5) {
    riskBand = 'mild-withdrawal';
    recommendedAction =
      'Mild opioid withdrawal (5\u201312) \u2014 supportive management; if initiating buprenorphine, usually await COWS >= 8\u201312 to avoid precipitated withdrawal.';
  } else if (complete) {
    riskBand = 'no-active-withdrawal';
    recommendedAction =
      'No active opioid withdrawal (0\u20134) \u2014 do NOT administer buprenorphine yet; monitor and repeat COWS.';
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

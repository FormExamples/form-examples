import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 1) {
    riskBand = 'high-risk';
    recommendedAction =
      'High 30-day mortality risk (~10.9%) \u2014 inpatient admission, evaluate RV strain (CTPA/echo + troponin/BNP), and monitor closely.';
  } else if (complete) {
    riskBand = 'low-risk';
    recommendedAction =
      'Low 30-day mortality risk (~1.0%) \u2014 consider early outpatient anticoagulation pathway if Hestia/social criteria and RV assessment are favourable (NICE NG158 / ESC 2019).';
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

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 45) {
    riskBand = 'high-fall-risk';
    recommendedAction =
      'High inpatient fall risk (Morse >= 45) \u2014 implement high-risk multifactorial fall-prevention bundle (bed/chair alarm, high-visibility bay, non-slip footwear, assisted toileting, culprit-drug review, orthostatic BP).';
  } else if (ev.totalScore >= 25) {
    riskBand = 'moderate-fall-risk';
    recommendedAction =
      'Moderate fall risk (Morse 25\u201344) \u2014 implement standard ward fall-prevention interventions (call bell in reach, low bed, clutter-free environment, mobility aid within reach).';
  } else if (complete) {
    riskBand = 'low-fall-risk';
    recommendedAction =
      'Low fall risk (Morse 0\u201324) \u2014 universal nursing safety care; reassess on transfer, medication change, or after any fall.';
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

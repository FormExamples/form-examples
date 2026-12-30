import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 8) {
    riskBand = 'urgent-and-standard-dols-required';
    recommendedAction =
      'Cheshire West Acid Test MET and deprivation occurring now \u2014 Managing Authority must immediately grant a 7-day Urgent Authorization AND submit Standard Authorization Form 1 to the Supervisory Body (Local Authority).';
  } else if (ev.totalScore >= 6) {
    riskBand = 'standard-dols-request-required';
    recommendedAction =
      'Cheshire West Acid Test MET \u2014 submit Standard DoLS Authorization Request (Form 1) to Supervisory Body before planned admission/restriction begins, and inform patient/family/IMCA.';
  } else if (complete) {
    riskBand = 'dols-not-triggered-review-restrictions';
    recommendedAction =
      'Cheshire West Acid Test not fully met \u2014 document least-restrictive care plan; if person has capacity and refuses care, DoLS cannot be used.';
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

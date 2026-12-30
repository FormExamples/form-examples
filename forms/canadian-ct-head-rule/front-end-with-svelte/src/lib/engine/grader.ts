import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 3) {
    riskBand = 'high-risk-ct-urgent';
    recommendedAction =
      'High risk for neurosurgical intervention \u2014 obtain urgent CT head within 1 hour (NICE NG232) and discuss with neurosurgery if positive.';
  } else if (ev.totalScore >= 1) {
    riskBand = 'medium-risk-ct-indicated';
    recommendedAction =
      'Medium risk for clinically important brain injury on CT \u2014 obtain CT head within 8 hours (or sooner if deteriorating).';
  } else if (complete) {
    riskBand = 'no-ct-indicated';
    recommendedAction =
      'Canadian CT Head Rule negative \u2014 CT head not indicated by rule; provide written head-injury advice and confirm no exclusion criteria (anticoagulation/coagulopathy/seizure).';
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

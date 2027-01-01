import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // CDC NHSN: the tissue depth decides the class; findings are not added up.
  const { depth, hasCriterion } = ev;
  if (depth === 'organ-space' || depth === 'deep-incisional') {
    riskBand = 'deep-or-organ-space-ssi';
    recommendedAction =
      'Meets CDC NHSN / UKHSA Deep Incisional or Organ/Space SSI criteria — urgent surgical review for washout/drainage, targeted IV antibiotics, and mandatory national SSI surveillance submission.';
  } else if (depth === 'superficial-only' && hasCriterion) {
    riskBand = 'superficial-incisional-ssi';
    recommendedAction =
      'Meets Superficial Incisional SSI criteria — obtain deep wound swab/pus before starting antibiotics, review sutures/dressing, and log in surgical-site surveillance registry.';
  } else if (depth === 'none' && hasCriterion) {
    recommendedAction =
      'Not classified: drainage or a positive culture conflicts with a clean healing wound. Re-examine the wound and record the depth.';
  } else if (hasCriterion) {
    recommendedAction =
      'Not classified: an SSI criterion is met but the depth is not recorded. Arrange surgical review and record the depth.';
  } else if (complete) {
    riskBand = 'no-ssi-identified';
    recommendedAction =
      'No CDC NHSN / UKHSA Surgical Site Infection criteria met — complete routine post-operative wound healing surveillance.';
  }
  // The score is an informational tally of findings; it does not decide the class.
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

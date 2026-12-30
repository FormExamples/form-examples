import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'deep-or-organ-space-ssi';
    recommendedAction =
      'Meets CDC NHSN / UKHSA Deep Incisional or Organ/Space SSI criteria \u2014 urgent surgical review for washout/drainage, targeted IV antibiotics, and mandatory national SSI surveillance submission.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'superficial-incisional-ssi';
    recommendedAction =
      'Meets Superficial Incisional SSI criteria \u2014 obtain deep wound swab/pus before starting antibiotics, review sutures/dressing, and log in surgical-site surveillance registry.';
  } else if (complete) {
    riskBand = 'no-ssi-identified';
    recommendedAction =
      'No CDC NHSN / UKHSA Surgical Site Infection criteria met \u2014 complete routine post-operative wound healing surveillance.';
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

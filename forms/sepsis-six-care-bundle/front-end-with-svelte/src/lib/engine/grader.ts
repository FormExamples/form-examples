import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 6) {
    riskBand = 'bundle-complete';
    recommendedAction =
      'All 6 Sepsis Six elements delivered within target window \u2014 reassess lactate, NEWS2, and senior review within 1 hour.';
  } else if (complete && ev.totalScore >= 4) {
    riskBand = 'bundle-incomplete-urgent';
    recommendedAction =
      'Sepsis Six bundle partially complete (4\u20135/6) \u2014 complete outstanding elements immediately and escalate to senior clinician.';
  } else if (complete) {
    riskBand = 'bundle-breach-critical';
    recommendedAction =
      'CRITICAL Sepsis Six bundle gap (<4/6) \u2014 immediate bedside senior intervention to deliver IV antibiotics, cultures, lactate, oxygen, and fluids.';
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

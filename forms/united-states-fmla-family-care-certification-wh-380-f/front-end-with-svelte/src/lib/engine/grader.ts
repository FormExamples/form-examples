import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 6) {
    riskBand = 'certified-family-fmla-leave';
    recommendedAction =
      'Meets US DOL Form WH-380-F criteria \u2014 issue signed provider certification to employee for HR submission (up to 12 workweeks protected unpaid leave per 12-month period).';
  } else if (complete && ev.totalScore >= 3) {
    riskBand = 'clarification-or-partial-criteria';
    recommendedAction =
      'Partial criteria met \u2014 confirm qualifying family relationship (spouse/child/parent), specific care duties, or intermittent frequency/duration estimate before signing.';
  } else if (complete) {
    riskBand = 'does-not-meet-fmla-criteria';
    recommendedAction =
      'Does not meet statutory FMLA WH-380-F serious health condition or family-care criteria \u2014 discuss state paid-family-leave or employer leave options.';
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

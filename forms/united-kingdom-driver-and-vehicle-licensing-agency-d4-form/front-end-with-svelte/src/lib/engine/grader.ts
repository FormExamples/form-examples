import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 3) {
    riskBand = 'refer-dvla-do-not-drive-group2';
    recommendedAction =
      'Does NOT meet Group 2 medical standard \u2014 advise driver not to drive Group 2 vehicles and submit completed D4 medical report to DVLA for specialist medical determination.';
  } else if (ev.totalScore >= 1) {
    riskBand = 'dvla-assessment-required';
    recommendedAction =
      'Minor/functional finding requires DVLA review or vehicle-adaptation assessment before Group 2 licensing.';
  } else if (complete) {
    riskBand = 'meets-group2-d4-standards';
    recommendedAction =
      'Meets UK DVLA Group 2 (HGV/PCV) D4 medical examination standards; sign and date D4 report (valid 4 months for submission).';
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

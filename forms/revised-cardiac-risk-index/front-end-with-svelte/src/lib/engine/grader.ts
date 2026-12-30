import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 3) {
    riskBand = 'class-iv-high-risk';
    recommendedAction =
      'RCRI >= 3 (Class IV, ~15% 30-day MACE risk) \u2014 multidisciplinary cardiology/anaesthetic optimization, preoperative BNP/NT-proBNP, and serial postoperative troponin surveillance.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'class-iii-elevated-risk';
    recommendedAction =
      'RCRI 2 (Class III, ~10.1% 30-day MACE risk) \u2014 assess functional capacity (METs), check preoperative BNP/NT-proBNP, and monitor postoperative troponins.';
  } else if (ev.totalScore >= 1) {
    riskBand = 'class-ii-moderate-risk';
    recommendedAction =
      'RCRI 1 (Class II, ~6.0% 30-day MACE risk) \u2014 optimize baseline medical therapy and consider perioperative biomarker surveillance if age >= 65.';
  } else if (complete) {
    riskBand = 'class-i-low-risk';
    recommendedAction =
      'RCRI 0 (Class I, ~3.9% 30-day MACE risk) \u2014 low perioperative cardiac risk; proceed without routine preoperative cardiac testing.';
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

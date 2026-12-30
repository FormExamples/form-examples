import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'high-risk-urgent-review';
    recommendedAction =
      'Urgent multidisciplinary diabetes optimization (specialist foot/renal/glycaemic review) and safety counselling.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'needs-intensification';
    recommendedAction =
      'Intensify glycaemic, BP, lipid, or cardiorenal therapy (consider SGLT2i/GLP-1 RA per NICE NG28) and recall in 3 months.';
  } else if (complete) {
    riskBand = 'on-target';
    recommendedAction =
      'All 8 NHS diabetes care processes and treatment targets on track; schedule routine annual review in 12 months.';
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

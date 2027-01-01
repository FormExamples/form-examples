import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // An active foot ulcer or severe hypoglycaemia is urgent whatever the total.
  const footUlcer = data?.screening?.footRiskStatus === 'active-ulcer';
  const severeHypo = data?.glycaemia?.severeHypoglycaemia === 'yes';
  if (footUlcer) {
    riskBand = 'high-risk-urgent-review';
    recommendedAction =
      'Active diabetic foot disease — refer to the multidisciplinary diabetic foot service within 1 working day (NICE NG19).';
  } else if (severeHypo) {
    riskBand = 'high-risk-urgent-review';
    recommendedAction =
      'Severe hypoglycaemia or impaired awareness — review glucose-lowering treatment now and give safety and driving advice.';
  } else if (ev.totalScore >= 5) {
    riskBand = 'high-risk-urgent-review';
    recommendedAction =
      'Urgent multidisciplinary diabetes optimization (specialist foot/renal/glycaemic review) and safety counselling.';
  } else if (ev.totalScore >= 1) {
    riskBand = 'needs-intensification';
    recommendedAction =
      'Address each item not on target (glycaemia, blood pressure, lipids, kidneys or screening; consider SGLT2i/GLP-1 RA per NICE NG28) and recall in 3 months.';
  } else if (complete) {
    riskBand = 'on-target';
    recommendedAction =
      'Every item checked here is on target; schedule routine annual review in 12 months.';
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

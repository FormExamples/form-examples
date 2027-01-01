import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // Published STOP-Bang rule: 5 or more, or 2 or more STOP items with male sex, BMI over 35 or a large neck.
  const sb = data?.sb;
  const stop = [sb?.snoring, sb?.tired, sb?.observedApnoea, sb?.bloodPressure].filter(
    (v) => v === 'yes'
  ).length;
  const chung =
    stop >= 2 && (sb?.bmiOver35 === 'yes' || sb?.neckOver40 === 'yes' || sb?.maleGender === 'yes');
  if (ev.totalScore >= 5 || chung) {
    riskBand = 'high-risk-osa';
    recommendedAction =
      'High risk of moderate-to-severe OSA (STOP-Bang 5 to 8, or 2 or more STOP items with male sex, BMI over 35 or neck over 40 cm) \u2014 refer for polysomnography / sleep study and apply perioperative OSA airway & opioid precautions.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'intermediate-risk-osa';
    recommendedAction = 'Intermediate risk of OSA (STOP-BANG 3\u20134); consider a sleep study.';
  } else if (complete) {
    riskBand = 'low-risk-osa';
    recommendedAction =
      'Low risk of moderate-to-severe OSA (STOP-BANG 0\u20132) \u2014 routine management.';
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

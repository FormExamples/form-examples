import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'high-risk-osa';
    recommendedAction =
      'High risk of moderate-to-severe OSA (STOP-BANG 5\u20138) \u2014 refer for polysomnography / sleep study and apply perioperative OSA airway & opioid precautions.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'intermediate-risk-osa';
    recommendedAction =
      'Intermediate risk of OSA (STOP-BANG 3\u20134) \u2014 review STOP >= 2 plus high-risk BANG criteria (BMI > 35, neck > 40 cm, or male sex); consider sleep study.';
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

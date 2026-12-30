import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 7) {
    riskBand = 'high-risk';
    recommendedAction =
      'High 6-week MACE risk (50\u201365%) \u2014 admit for early invasive cardiology strategy and acute coronary syndrome management.';
  } else if (ev.totalScore >= 4) {
    riskBand = 'moderate-risk';
    recommendedAction =
      'Moderate 6-week MACE risk (12\u201317%) \u2014 admit/observe for serial troponins, telemetry, and non-invasive or invasive ischaemia evaluation.';
  } else if (complete) {
    riskBand = 'low-risk';
    recommendedAction =
      'Low 6-week MACE risk (0.9\u20131.7%) \u2014 candidate for early discharge with outpatient follow-up if serial troponin and clinical picture are reassuring.';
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

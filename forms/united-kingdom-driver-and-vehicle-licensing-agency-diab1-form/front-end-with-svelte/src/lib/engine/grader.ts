import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 4) {
    riskBand = 'must-not-drive-notify-dvla';
    recommendedAction =
      'MUST NOT DRIVE \u2014 statutory DVLA disqualification criterion triggered (impaired hypo awareness or recurrent severe hypoglycaemia). Notify DVLA immediately via DIAB1 and arrange urgent diabetes review.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'notify-dvla-medical-review';
    recommendedAction =
      'Notify DVLA (DIAB1) and arrange medical/visual review \u2014 temporary cessation of driving (especially Group 2) applies until DVLA medical fitness is confirmed.';
  } else if (complete) {
    riskBand = 'meets-dvla-standards';
    recommendedAction =
      'Reported diabetes control and monitoring align with DVLA medical standards; ensure timely DVLA notification for insulin/Group 2 licence renewal.';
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

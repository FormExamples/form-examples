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
      'MUST NOT DRIVE \u2014 statutory DVLA seizure/epilepsy disqualification applies. Advise patient immediately not to drive, document in medical record, and instruct patient to notify DVLA via Form FEP1.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'dvla-review-or-temporary-cessation';
    recommendedAction =
      'Temporary driving cessation / DVLA medical review required (ASM withdrawal 6-month rule, Group 2 5/10-year rule, or high-risk lesion) \u2014 submit FEP1 and confirm DVLA clearance before resuming.';
  } else if (complete) {
    riskBand = 'meets-group-1-standards';
    recommendedAction =
      'Meets standard Group 1 seizure-free criteria (>= 12 months waking seizure-free) \u2014 ensure DVLA has restored entitlement before driving.';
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

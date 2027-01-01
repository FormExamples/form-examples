import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (data?.mar?.administrationStatus === 'omitted-critical-dose') {
    riskBand = 'critical-medication-safety-stop';
    recommendedAction =
      'Critical medicine dose omitted: escalate to the prescriber and ward pharmacist now and agree when it will be given.';
  } else if (complete && ev.totalScore >= 4) {
    riskBand = 'safe-administration-complete';
    recommendedAction =
      'Medication administration safety checks complete \u2014 sign MAR chart and monitor expected clinical response.';
  } else if (complete && ev.totalScore >= 2) {
    riskBand = 'safety-check-gap-hold';
    recommendedAction =
      'Safety verification gap \u2014 HOLD administration until Five Rights, allergy status, and independent double-check are verified.';
  } else if (complete) {
    riskBand = 'critical-medication-safety-stop';
    recommendedAction =
      "CRITICAL MEDICATION SAFETY STOP \u2014 do not administer until discrepancy resolved; escalate omitted critical dose (Parkinson's, insulin, antimicrobials, anticoagulants) immediately.";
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

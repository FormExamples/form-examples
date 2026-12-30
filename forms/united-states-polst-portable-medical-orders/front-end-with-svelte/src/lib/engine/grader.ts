import type { AssessmentData, GradingResult } from './types.js';
import { evaluatePolst } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePolst(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.conflict || ev.clinicianSigned === 'no' || ev.patientOrSurrogateSigned === 'no') {
    riskBand = 'invalid-conflict-or-unsigned';
    score = 2;
    recommendedAction =
      'POLST is NOT valid for EMS/emergency execution — resolve Section A/B conflict or missing statutory signatures.';
  } else if (complete && ev.cprOrder === 'dnr') {
    riskBand = 'valid-dnr-order';
    score = 1;
    recommendedAction =
      'Valid actionable POLST (DNR) — keep original prominently visible at home/bedside, upload to EHR/state POLST registry, and review on transfer.';
  } else if (complete && ev.cprOrder === 'attempt-cpr') {
    riskBand = 'valid-full-code';
    score = 0;
    recommendedAction =
      'Valid actionable POLST (Attempt CPR / Full Treatment) — distribute copies to patient, care setting, and EHR.';
  }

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

import type { AssessmentData, GradingResult } from './types.js';
import { detectFlaggedIssues } from './flagged-issues.js';
import { eligibilityReasons, inputsFor, missingItems } from './qrisk3-eligibility.js';

// QRISK3 input record. This form does not calculate a QRISK3 result: the published
// algorithm is licensed software, and a substitute formula would give a number that
// is not a QRISK3 risk. The grader says whether QRISK3 is valid for the patient and
// whether every input is recorded; the result comes from https://qrisk.org.

/**
 * The state of the record. The percentage, band, heart age and linear predictor are
 * always withheld; the fields stay so that a stored record keeps its shape.
 */
export function calculateQrisk3Grade(data: AssessmentData): GradingResult {
  const reasons = eligibilityReasons(data);
  const missing = missingItems(data);
  const complete = missing.length === 0 ? 'complete' : 'incomplete';
  return {
    tenYearRiskPercent: null,
    riskBand: '',
    heartAge: null,
    linearPredictor: null,
    inputStatus: reasons.length > 0 ? 'not-eligible' : complete,
    eligibilityReasons: reasons,
    missingItems: missing,
    inputs: inputsFor(data).map((i) => ({ id: i.id, factor: i.factor, value: i.read(data) })),
    flaggedIssues: detectFlaggedIssues(data),
    timestamp: new Date().toISOString()
  };
}

import type { AssessmentData, GradingResult } from './types';
import { evaluateRules } from './risk-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { ageOutsideQrisk3, missingQrisk3Items } from './qrisk3-inputs';

export type RiskResult = Omit<GradingResult, 'additionalFlags' | 'timestamp'>;

/**
 * The state of the record and the findings. The percentage, category and heart age
 * are always withheld, because this form does not calculate QRISK3; the fields stay
 * so that a stored record keeps its shape.
 */
export function calculateRisk(data: AssessmentData): RiskResult {
  const missingItems = missingQrisk3Items(data);
  const complete = missingItems.length === 0 ? 'complete' : 'incomplete';
  return {
    riskCategory: '',
    tenYearRiskPercent: null,
    heartAge: null,
    inputStatus: ageOutsideQrisk3(data) ? 'not-eligible' : complete,
    missingItems,
    firedRules: evaluateRules(data)
  };
}

/** The findings and the clinical flags, for the report and the dashboard. */
export function gradeAssessment(data: AssessmentData): GradingResult {
  return {
    ...calculateRisk(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}

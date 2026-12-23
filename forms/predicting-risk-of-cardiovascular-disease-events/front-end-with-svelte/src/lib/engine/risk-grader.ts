import type { AssessmentData, GradingResult } from './types';
import { evaluateRules } from './risk-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { estimatePreventRisk } from './prevent-equations';

/**
 * Pure function: estimates PREVENT risk and evaluates all rules against the
 * assessment data. Returns a complete GradingResult: risk category, percentages,
 * fired rules, and additional flags.
 */
export function calculateRisk(data: AssessmentData): GradingResult {
  const risk = estimatePreventRisk(data);
  return {
    ...risk,
    firedRules: evaluateRules(data, risk),
    additionalFlags: detectAdditionalFlags(data, risk),
    timestamp: new Date().toISOString()
  };
}

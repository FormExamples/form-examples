import type { AssessmentData, MRCGrade, FiredRule, GradingResult } from './types';
import { mrcRules } from './mrc-rules';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Pure function: returns the MRC dyspnoea grade that was recorded, or null when none was.
 * An unanswered scale is not grade 1.
 */
export function calculateMRC(data: AssessmentData): {
  mrcGrade: MRCGrade | null;
  missingItems: string[];
  firedRules: FiredRule[];
} {
  const rule = mrcRules.find((r) => r.evaluate(data));
  if (!rule) return { mrcGrade: null, missingItems: ['MRC dyspnoea grade'], firedRules: [] };
  const { id, system, description, grade } = rule;
  return { mrcGrade: grade, missingItems: [], firedRules: [{ id, system, description, grade }] };
}

/**
 * Pure function: the recorded MRC grade, its rule, and the additional flags. This is the
 * shared engine entry point used by both the wizard (on submit) and the dashboard.
 */
export function calculateRespirologyGrade(data: AssessmentData): GradingResult {
  return {
    ...calculateMRC(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}

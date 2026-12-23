import { detectAdditionalFlags } from './flagged-issues.js';
import { validationRules } from './validation-rules.js';
import type { AssessmentData, GradingResult } from './types.js';

/** Check that the record is complete. Pure: no clock, no storage. */
export function grade(data: AssessmentData): GradingResult {
  const firedRules = validationRules
    .filter((rule) => !rule.answered(data))
    .map(({ id, category, description, field }) => ({ id, category, description, field }));
  const total = validationRules.length;

  return {
    overallStatus: firedRules.length === 0 ? 'complete' : 'incomplete',
    completenessPercent: Math.round(((total - firedRules.length) / total) * 100),
    firedRules,
    additionalFlags: detectAdditionalFlags(data)
  };
}

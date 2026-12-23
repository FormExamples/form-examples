import { mrcRules } from './mrc-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';

/**
 * Pure function: returns the MRC dyspnoea grade that was recorded, or null when none was.
 * An unanswered scale is not grade 1.
 */
function calculateMRC(data) {
  const rule = mrcRules.find((r) => r.evaluate(data));
  if (!rule) return { mrcGrade: null, missingItems: ['MRC dyspnoea grade'], firedRules: [] };
  const { id, system, description, grade } = rule;
  return { mrcGrade: grade, missingItems: [], firedRules: [{ id, system, description, grade }] };
}

/**
 * Pure function: the recorded MRC grade, its rule, and the additional flags. This is the
 * shared engine entry point used by both the wizard (on submit) and the dashboard.
 */
function calculateRespirologyGrade(data) {
  return {
    ...calculateMRC(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}

export { calculateMRC, calculateRespirologyGrade };

import { abeGroup, gradeSpirometry, missingItems } from './gold-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';

/**
 * Pure function: the GOLD grade from post-bronchodilator spirometry, and the GOLD A/B/E
 * group. goldStage is null when the airflow is not obstructed ('not-copd') or the
 * spirometry is not entered ('incomplete').
 */
function calculateGold(data) {
  return {
    ...gradeSpirometry(data),
    abcdGroup: abeGroup(data),
    missingItems: missingItems(data)
  };
}

/**
 * Full grading entry point: computes the GOLD grade, group, fired rules and safety flags,
 * stamping the result with the time of grading. Both the wizard and the dashboard derive
 * their output from this one function.
 */
function gradeAssessment(data) {
  return {
    ...calculateGold(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}

export { calculateGold, gradeAssessment };

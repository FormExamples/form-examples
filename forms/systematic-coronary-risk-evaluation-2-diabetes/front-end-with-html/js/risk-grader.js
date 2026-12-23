import { detectAdditionalFlags } from './flagged-issues.js';
import { evaluateRules } from './risk-rules.js';
import { estimateScore2Diabetes } from './score2-diabetes.js';

// SCORE2-Diabetes - Pure scoring engine: the 10-year risk and its category,
// the clinical findings, and the safety flags.

/**
 * Returns the SCORE2-Diabetes risk and the rules that fired. The category comes
 * from the score, or from established disease or severe target-organ damage. The
 * fired rules are findings to review; they do not set the category.
 */
function calculateRisk(data) {
  return { ...estimateScore2Diabetes(data), firedRules: evaluateRules(data) };
}

/** Full grading: risk + flags + timestamp. */
function gradeAssessment(data) {
  const risk = calculateRisk(data);
  return {
    ...risk,
    additionalFlags: detectAdditionalFlags(data, risk),
    timestamp: new Date().toISOString()
  };
}

export { calculateRisk, gradeAssessment };

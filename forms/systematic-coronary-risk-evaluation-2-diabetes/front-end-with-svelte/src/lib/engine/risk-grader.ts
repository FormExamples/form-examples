import type { AssessmentData, FiredRule, GradingResult, Score2DiabetesEstimate } from './types.js';
import { evaluateRules } from './risk-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';
import { estimateScore2Diabetes } from './score2-diabetes.js';

/**
 * Pure function: the SCORE2-Diabetes risk and the rules that fired. The category
 * comes from the score, or from established disease or severe target-organ damage.
 * The fired rules are findings to review; they do not set the category.
 */
export function calculateRisk(
  data: AssessmentData
): Score2DiabetesEstimate & { firedRules: FiredRule[] } {
  return { ...estimateScore2Diabetes(data), firedRules: evaluateRules(data) };
}

/** Full grading: risk calculation + additional flags + timestamp. */
export function gradeAssessment(data: AssessmentData): GradingResult {
  const risk = calculateRisk(data);
  return {
    ...risk,
    additionalFlags: detectAdditionalFlags(data, risk),
    timestamp: new Date().toISOString()
  };
}

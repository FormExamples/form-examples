import { detectAdditionalFlags } from './flagged-issues.js';
import { estimatePreventRisk } from './prevent-equations.js';
import { evaluateRules } from './risk-rules.js';

// PREVENT risk grader. Pure function: takes an `AssessmentData` object and
// returns a complete GradingResult: risk category, percentages, fired rules and
// additional flags.
//
// Risk category cutoffs (10-year total CVD):
//   < 5%       -> low
//   5-7.4%     -> borderline
//   7.5-19.9%  -> intermediate
//   >= 20%     -> high

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').GradingResult} GradingResult
 */

/**
 * @param {AssessmentData} data
 * @returns {GradingResult}
 */
function calculateRisk(data) {
  const risk = estimatePreventRisk(data);
  return {
    ...risk,
    firedRules: evaluateRules(data, risk),
    additionalFlags: detectAdditionalFlags(data, risk),
    timestamp: new Date().toISOString()
  };
}

export { calculateRisk };

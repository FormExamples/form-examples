import { fertilityRules, missingConcernAnswers } from './rules.js';

// NICE CG156 Fertility grader. Pure functions: take an `AssessmentData`
// object, fire each rule, and produce an overall concern level (Low /
// Moderate / High) plus the audit trail of fired rules.
//
// Concern level cutoffs (sum of fired rule weights):
//   0..2   -> low concern
//   3..6   -> moderate concern
//   >= 7   -> high concern

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').ConcernLevel} ConcernLevel
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Classify a numeric concern score into a category.
 * @param {number} score
 * @returns {ConcernLevel}
 */
function classifyConcernScore(score) {
  if (score >= 7) return 'high';
  if (score >= 3) return 'moderate';
  return 'low';
}

/**
 * Evaluate the NICE CG156 ruleset against the assessment data.
 *
 * @param {AssessmentData} data
 */
function calculateConcern(data) {
  const firedRules = [];
  let totalScore = 0;

  for (const rule of fertilityRules) {
    try {
      if (rule.evaluate(data)) {
        totalScore += rule.weight;
        firedRules.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          score: rule.weight
        });
      }
    } catch (e) {
      console.warn(`Fertility rule ${rule.id} evaluation failed:`, e);
    }
  }

  // An unanswered item can only add to the score, so a raised band already stands.
  const complete = missingConcernAnswers(data).length === 0;
  const level = classifyConcernScore(totalScore);
  const concernLevel = level === 'low' && !complete ? '' : level;
  const provisional = !complete && concernLevel === 'moderate';
  return {
    concernScore: complete ? totalScore : null,
    minimumScore: totalScore,
    concernLevel,
    provisional,
    firedRules
  };
}

export { classifyConcernScore, calculateConcern };

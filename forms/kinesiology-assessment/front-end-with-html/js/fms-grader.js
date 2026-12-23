import { scorePatterns } from './fms-rules.js';
import { fmsCategory, riskBand } from './types.js';

// Functional Movement Screen (FMS) grader. Pure functions: take an
// `AssessmentData` object, return the total FMS score (0-21), category
// label, risk band, and a list of fired rules (one per pattern that
// contributed to the score).
//
// FMS scoring:
//    0-14 = Increased injury risk (published threshold)
//   15-17 = Moderate injury risk
//   18-21 = Low injury risk
//
// For bilateral tests, the lower of the left/right scores is used.
// Pain during a movement, or on its clearing test, sets that pattern to 0.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Pure: calculate the total FMS score for the supplied assessment data.
 * Returns the 0-21 total, category label, risk band, and per-pattern
 * audit trail.
 *
 * @param {AssessmentData} data
 * @returns {{ totalScore: number|null, highestPossibleScore: number, fmsCategoryLabel: string,
 *   riskBand: 'low-risk'|'moderate-risk'|'at-risk'|'', provisional: boolean,
 *   unansweredCount: number, firedRules: FiredRule[] }}
 */
function gradeFMS(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  const patterns = scorePatterns(data.fmsPatterns);

  for (const { definition, score, zeroedBy } of patterns) {
    if (score === null) continue;
    let description = definition.description;
    if (zeroedBy === 'pain') description = `Pain during ${definition.pattern} - score set to 0`;
    if (zeroedBy === 'clearing') {
      description = `Pain on the clearing test for ${definition.pattern} - score set to 0`;
    }
    firedRules.push({ id: definition.id, pattern: definition.pattern, description, score });
  }

  // A lower score is worse, so an incomplete screen is judged on the highest score
  // still possible. That can prove a raised risk, but it cannot prove a low one.
  const unansweredCount = patterns.filter((p) => !p.complete).length;
  const highestPossibleScore = patterns.reduce((sum, p) => sum + p.highest, 0);
  const complete = unansweredCount === 0;
  const best = riskBand(highestPossibleScore);
  const band = complete || best !== 'low-risk' ? best : '';

  return {
    totalScore: complete ? highestPossibleScore : null,
    highestPossibleScore,
    fmsCategoryLabel: band === '' ? '' : fmsCategory(highestPossibleScore),
    riskBand: band,
    provisional: !complete && band !== '',
    unansweredCount,
    firedRules
  };
}

export { gradeFMS };

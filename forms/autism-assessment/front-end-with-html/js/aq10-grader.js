import { aq10Questions } from './aq10-rules.js';
import { aq10Category } from './types.js';

// AQ-10 grader. Pure functions: take an `AssessmentData` object, return
// the total AQ-10 score (0-10), its category label, and the list of
// scored items contributing to the total.
//
// Cutoff:
//   0-5  -> Below threshold
//   6-10 -> At or above threshold (consider full diagnostic assessment)
//
// The score is null until all ten items are answered. The category is then '' unless
// `minimumScore`, the points so far, already reaches the threshold.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Calculate AQ-10 score and per-question fired rules.
 * @param {AssessmentData} data
 * @returns {{ aq10Score: (number|null), minimumScore: number, aq10CategoryLabel: string,
 *             firedRules: FiredRule[] }}
 */
function calculateAQ10(data) {
  const q = data.aq10Questionnaire;
  // null means unanswered: a blank is never read as 0.
  const scores = [
    q.q1, q.q2, q.q3, q.q4, q.q5,
    q.q6, q.q7, q.q8, q.q9, q.q10
  ].map((score) => score ?? null);
  const unanswered = scores.filter((score) => score === null).length;
  const minimumScore = scores.reduce((sum, score) => sum + (score ?? 0), 0);
  const aq10Score = unanswered === 0 ? minimumScore : null;

  /** @type {FiredRule[]} */
  const firedRules = [];

  for (let i = 0; i < scores.length; i++) {
    const score = scores[i];
    if (score !== null && score > 0) {
      const question = aq10Questions[i];
      firedRules.push({
        id: question.id,
        domain: question.domain,
        description: question.text,
        score
      });
    }
  }

  return {
    aq10Score,
    minimumScore,
    aq10CategoryLabel: aq10Category(aq10Score, minimumScore),
    firedRules
  };
}

export { calculateAQ10 };

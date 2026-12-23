import { ipssQuestions } from './ipss-rules.js';
import { ipssCategory } from './types.js';

// IPSS (International Prostate Symptom Score) grader. Pure functions: take
// an `AssessmentData` object, return the total IPSS score (0-35), its
// category, and the per-question fired rules.
//
// Categories:
//   0-7   -> Mild
//   8-19  -> Moderate
//   20-35 -> Severe

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Calculate IPSS total score and per-question fired rules.
 * While an item is unanswered (`null`) there is no total, and a category only
 * once the answers already reach Moderate; it is then provisional. A
 * `0` answer is included in the count but does not fire a rule (per the
 * SvelteKit reference engine, only positive scores produce a fired-rule
 * entry).
 *
 * @param {AssessmentData} data
 * @returns {{ ipssScore: number|null, ipssCategoryLabel: string, provisional: boolean, answeredTotal: number, firedRules: FiredRule[] }}
 */
function calculateIPSS(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  const q = data.ipssQuestionnaire;

  const scores = [q.q1, q.q2, q.q3, q.q4, q.q5, q.q6, q.q7];
  let answeredTotal = 0;

  for (let i = 0; i < scores.length; i++) {
    const score = scores[i];
    if (score === null || score === undefined) continue;
    answeredTotal += score;
    if (score > 0) {
      const question = ipssQuestions[i];
      firedRules.push({
        id: question.id,
        domain: question.domain,
        description: question.text,
        score
      });
    }
  }

  // Unanswered questions add nothing, so this is the lowest total the answers
  // allow. It is the IPSS total only when all seven are answered.
  const complete = scores.every((score) => score !== null && score !== undefined);
  const ipssCategoryLabel =
    complete || answeredTotal > 7 ? ipssCategory(answeredTotal) : '';

  return {
    ipssScore: complete ? answeredTotal : null,
    ipssCategoryLabel,
    provisional: !complete && ipssCategoryLabel !== '',
    answeredTotal,
    firedRules
  };
}

export { calculateIPSS };

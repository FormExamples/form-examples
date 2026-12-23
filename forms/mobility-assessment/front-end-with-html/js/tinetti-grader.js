import { scoreDomain, tinettiAnswers, tinettiBalanceItems, tinettiGaitItems } from './tinetti-rules.js';
import { tinettiCategory } from './types.js';

// Tinetti grader. Pure functions: take an `AssessmentData` object, return
// the total Tinetti score (0-28), the balance subscore (0-16), the gait
// subscore (0-12), the risk-category label, and the list of fired rules
// (items where the patient scored above zero).
//
// Tinetti Total Score (0-28):
//   25-28 = Low fall risk
//   19-24 = Moderate fall risk
//   0-18  = High fall risk

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Calculate Tinetti score from assessment data.
 * @param {AssessmentData} data
 * @returns {{ tinettiTotal: number|null, highestPossibleScore: number,
 *            balanceScore: number|null, gaitScore: number|null,
 *            tinettiCategoryLabel: string, provisional: boolean,
 *            unansweredCount: number, firedRules: FiredRule[] }}
 */
function calculateTinetti(data) {
  const answers = tinettiAnswers(data);
  const balance = scoreDomain(tinettiBalanceItems, answers.balance);
  const gait = scoreDomain(tinettiGaitItems, answers.gait);

  /** @type {FiredRule[]} */
  const firedRules = [];
  const addFired = (domain, items, scores) => {
    items.forEach((item, i) => {
      const score = scores[i];
      if (score !== null && score > 0) {
        firedRules.push({ id: item.id, domain, description: item.text, score });
      }
    });
  };
  addFired('Balance', tinettiBalanceItems, answers.balance);
  addFired('Gait', tinettiGaitItems, answers.gait);

  // A lower score is worse, so an incomplete test is judged on the highest score
  // still possible. That can prove a raised risk, but it cannot prove a low one.
  const unansweredCount = balance.unanswered + gait.unanswered;
  const highestPossibleScore = balance.highest + gait.highest;
  const complete = unansweredCount === 0;
  const best = tinettiCategory(highestPossibleScore);
  const tinettiCategoryLabel = complete || best !== 'Low fall risk' ? best : '';

  return {
    tinettiTotal: complete ? highestPossibleScore : null,
    highestPossibleScore,
    balanceScore: balance.unanswered === 0 ? balance.sum : null,
    gaitScore: gait.unanswered === 0 ? gait.sum : null,
    tinettiCategoryLabel,
    provisional: !complete && tinettiCategoryLabel !== '',
    unansweredCount,
    firedRules
  };
}

export { calculateTinetti };

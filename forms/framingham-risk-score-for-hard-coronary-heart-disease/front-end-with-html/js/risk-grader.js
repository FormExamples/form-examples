import { allRules } from './risk-rules.js';
import { calculateFraminghamRisk, lowestPossibleRisk, missingItems } from './utils.js';

// Framingham Risk Score — risk grader.
//
// Vanilla-JS port of `src/lib/engine/risk-grader.ts`. Pure function: computes
// the 10-year hard-CHD risk percentage, fires every rule whose predicate
// evaluates true, and assigns a low/intermediate/high category.

function categoryFor(percent) {
  if (percent < 10.0) return 'low';
  if (percent < 20.0) return 'intermediate';
  return 'high';
}

/**
 * While an item is unanswered there is no percentage. The category is then the
 * lowest one still possible: withheld ('') if that is low, otherwise shown as
 * provisional, because the answers so far already reach it.
 *
 * @param {object} data Full assessment data.
 * @returns {{ riskCategory: string, provisional: boolean,
 *             tenYearRiskPercent: number | null, missingItems: string[],
 *             firedRules: Array<{id:string,category:string,description:string,riskLevel:string}> }}
 */
function calculateRisk(data) {
  const exact = calculateFraminghamRisk(data);
  const percent = Math.round((exact ?? lowestPossibleRisk(data)) * 10) / 10;
  const lowest = categoryFor(percent);
  const provisional = exact === null && lowest !== 'low';
  const riskCategory = exact === null && lowest === 'low' ? '' : lowest;

  const firedRules = [];
  for (const rule of allRules()) {
    if (rule.evaluate(data, { riskCategory, provisional })) {
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        riskLevel: rule.riskLevel
      });
    }
  }

  return {
    riskCategory,
    provisional,
    tenYearRiskPercent: exact === null ? null : percent,
    missingItems: missingItems(data),
    firedRules
  };
}

export { calculateRisk };

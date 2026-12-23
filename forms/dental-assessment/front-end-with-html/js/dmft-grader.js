import { dmftRules } from './dmft-rules.js';
import { scoreDMFT } from './types.js';

/**
 * DMFT (Decayed, Missing, Filled Teeth) grader. Pure function: returns the DMFT
 * total (0-28), its caries-experience group and the fired rules.
 *
 * @param {import('./types.js').AssessmentData} data
 * @returns {import('./types.js').DMFTScore & { firedRules: import('./types.js').FiredRule[] }}
 */
function calculateDMFT(data) {
  /** @type {import('./types.js').FiredRule[]} */
  const firedRules = [];
  for (const rule of dmftRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          system: rule.system,
          description: rule.description,
          category: rule.category
        });
      }
    } catch (e) {
      // One broken rule must not stop the grading.
      console.warn(`DMFT rule ${rule.id} evaluation failed:`, e);
    }
  }
  return { ...scoreDMFT(data.dmftAssessment), firedRules };
}

export { calculateDMFT };

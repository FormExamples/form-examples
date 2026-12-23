import type { AssessmentData, DMFTScore, FiredRule } from './types';
import { dmftRules } from './dmft-rules';
import { scoreDMFT } from './utils';

/**
 * DMFT (Decayed, Missing, Filled Teeth) grader. Pure function: returns the DMFT
 * total (0-28), its caries-experience group and the fired rules.
 */
export function calculateDMFT(data: AssessmentData): DMFTScore & { firedRules: FiredRule[] } {
  const firedRules: FiredRule[] = [];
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

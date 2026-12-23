import { asaRules } from './asa-rules.js';
import { unansweredItems } from './completeness.js';

/**
 * Pure function: evaluates all ASA rules against patient data.
 * Returns the maximum grade among all fired rules (worst comorbidity),
 * defaulting to ASA I for healthy patients with no fired rules. While an item is
 * unanswered, ASA I is withheld (null) and a higher grade is provisional.
 */
export function calculateASA(data) {
  const firedRules = [];

  for (const rule of asaRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          system: rule.system,
          description: rule.description,
          grade: rule.grade
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading
      console.warn(`ASA rule ${rule.id} evaluation failed:`, e);
    }
  }

  const unanswered = unansweredItems(data);
  const leastPossible = Math.max(
    1,
    ...firedRules.map((r) => r.grade),
    ...unanswered.map((item) => item.atLeast ?? 1)
  );
  const incomplete = unanswered.length > 0;
  const asaGrade = incomplete && leastPossible === 1 ? null : leastPossible;

  return {
    asaGrade,
    firedRules,
    missingItems: unanswered.map((item) => item.name),
    provisional: incomplete && asaGrade !== null && asaGrade < 5
  };
}

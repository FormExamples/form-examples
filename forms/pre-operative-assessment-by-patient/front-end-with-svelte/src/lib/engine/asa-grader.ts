import type { AssessmentData, ASAGrade, FiredRule } from './types';
import { asaRules } from './asa-rules';
import { unansweredItems } from './completeness';

/**
 * Pure function: evaluates all ASA rules against patient data.
 * Returns the maximum grade among all fired rules (worst comorbidity),
 * defaulting to ASA I for healthy patients with no fired rules. While an item is
 * unanswered, ASA I is withheld (null) and a higher grade is provisional.
 */
export function calculateASA(data: AssessmentData): {
  asaGrade: ASAGrade | null;
  firedRules: FiredRule[];
  missingItems: string[];
  provisional: boolean;
} {
  const firedRules: FiredRule[] = [];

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
  ) as ASAGrade;
  const incomplete = unanswered.length > 0;
  const asaGrade = incomplete && leastPossible === 1 ? null : leastPossible;

  return {
    asaGrade,
    firedRules,
    missingItems: unanswered.map((item) => item.name),
    provisional: incomplete && asaGrade !== null && asaGrade < 5
  };
}

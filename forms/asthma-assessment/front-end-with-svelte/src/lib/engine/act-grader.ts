import type { ACTRule, AssessmentData, ACTScore, ControlLevel, FiredRule } from './types';
import { actRules } from './act-rules';
import { classifyACTScore } from './utils';

/** The unanswered ACT questions, in order. */
export function unansweredActItems(data: AssessmentData): ACTRule[] {
  return actRules.filter((rule) => rule.evaluate(data) === 0);
}

/**
 * Score the 5-question Asthma Control Test, with a per-question audit trail.
 *
 * A high score is good, so a blank question counts for nothing in a sum but could
 * still be worth 5. With a question blank there is no total. The control level is
 * shown only when even the best possible total is below 20; it is then marked
 * provisional.
 */
export function calculateACT(data: AssessmentData): {
  actScore: ACTScore;
  controlLevel: ControlLevel;
  provisional: boolean;
  answeredCount: number;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  let total = 0;

  for (const rule of actRules) {
    const score = rule.evaluate(data);
    if (score > 0) {
      total += score;
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        score
      });
    }
  }

  const answeredCount = firedRules.length;
  const unanswered = actRules.length - answeredCount;
  if (unanswered === 0) {
    return {
      actScore: total,
      controlLevel: classifyACTScore(total),
      provisional: false,
      answeredCount,
      firedRules
    };
  }

  const bestPossible = total + unanswered * 5;
  const provisional = bestPossible < 20;
  return {
    actScore: null,
    controlLevel: provisional ? classifyACTScore(bestPossible) : '',
    provisional,
    answeredCount,
    firedRules
  };
}

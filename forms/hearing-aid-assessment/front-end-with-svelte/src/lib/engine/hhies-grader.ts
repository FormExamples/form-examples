import type { AssessmentData, FiredRule } from './types';
import { hhiesQuestions, unansweredHhiesQuestions } from './hhies-rules';
import { hhiesCategory } from './utils';

/**
 * Pure function: calculates the HHIE-S score from patient questionnaire data.
 * Returns the total score (0-40), its category label, and fired rules
 * for each question that contributed to the score.
 *
 * HHIE-S Scoring:
 *   0-8   = No handicap
 *   10-24 = Mild to moderate handicap
 *   26-40 = Significant handicap
 *
 * While a question is unanswered, "No handicap" and its total are withheld and
 * a higher band is provisional (spec §3).
 */
export function calculateHHIES(data: AssessmentData): {
  hhiesScore: number | null;
  hhiesCategoryLabel: string;
  provisional: boolean;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const q = data.hhiesQuestionnaire;

  const scores: (number | null)[] = [q.q1, q.q2, q.q3, q.q4, q.q5, q.q6, q.q7, q.q8, q.q9, q.q10];

  // The lowest total still possible: an unanswered question can only add to it.
  let total = 0;

  for (let i = 0; i < scores.length; i++) {
    const score = scores[i];
    if (score !== null && score > 0) {
      const question = hhiesQuestions[i];
      firedRules.push({
        id: question.id,
        domain: question.domain,
        description: question.text,
        score
      });
      total += score;
    }
  }

  const incomplete = unansweredHhiesQuestions(data).length > 0;
  // "No handicap" needs all ten answers.
  const hhiesScore = incomplete && total <= 8 ? null : total;
  const provisional = incomplete && hhiesScore !== null;
  const hhiesCategoryLabel = hhiesCategory(hhiesScore);

  return { hhiesScore, hhiesCategoryLabel, provisional, firedRules };
}

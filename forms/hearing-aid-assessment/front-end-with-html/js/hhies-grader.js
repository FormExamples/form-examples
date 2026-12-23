import { hhiesQuestions, unansweredHhiesQuestions } from './hhies-rules.js';
import { hhiesCategory } from './types.js';

// HHIE-S grader. Pure function: takes an `AssessmentData` object and
// returns the total HHIE-S score (0-40), its category label, and the list
// of fired rules (questions that scored > 0).
//
// Score categories:
//    0-8   -> No handicap
//   10-24  -> Mild to moderate handicap
//   26-40  -> Significant handicap
//
// While a question is unanswered, "No handicap" and its total are withheld and
// a higher band is provisional (spec §3).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Calculate the HHIE-S total score from the patient questionnaire.
 *
 * @param {AssessmentData} data
 * @returns {{ hhiesScore: number | null, hhiesCategoryLabel: string, provisional: boolean, firedRules: FiredRule[] }}
 */
function calculateHHIES(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  const q = data.hhiesQuestionnaire;

  const scores = [
    q.q1, q.q2, q.q3, q.q4, q.q5,
    q.q6, q.q7, q.q8, q.q9, q.q10
  ];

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

/**
 * Convenience: produce the full grading result with score, severity, and
 * fired rules.
 * @param {AssessmentData} data
 * @returns {{ score: number | null, severity: string, provisional: boolean, firedRules: FiredRule[] }}
 */
function gradeHHIES(data) {
  const { hhiesScore, hhiesCategoryLabel, provisional, firedRules } = calculateHHIES(data);
  return { score: hhiesScore, severity: hhiesCategoryLabel, provisional, firedRules };
}

export { calculateHHIES, gradeHHIES };

import type { AssessmentData, FiredRule } from './types';
import { ipssQuestions } from './ipss-rules';
import { ipssCategory } from './utils';

/**
 * Pure function: calculates the IPSS score from patient questionnaire data.
 * Returns the total score (0-35), its category label, and fired rules
 * for each question that contributed to the score.
 *
 * IPSS Scoring:
 *   0-7   = Mild symptoms
 *   8-19  = Moderate symptoms
 *   20-35 = Severe symptoms
 */
export function calculateIPSS(data: AssessmentData): {
  ipssScore: number | null;
  ipssCategoryLabel: string;
  provisional: boolean;
  answeredTotal: number;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const q = data.ipssQuestionnaire;

  const scores: (number | null)[] = [q.q1, q.q2, q.q3, q.q4, q.q5, q.q6, q.q7];

  let answeredTotal = 0;

  for (let i = 0; i < scores.length; i++) {
    const score = scores[i];
    if (score !== null && score > 0) {
      const question = ipssQuestions[i];
      firedRules.push({
        id: question.id,
        domain: question.domain,
        description: question.text,
        score
      });
      answeredTotal += score;
    } else if (score !== null) {
      answeredTotal += score;
    }
  }

  // Unanswered questions add nothing, so this is the lowest total the answers
  // allow. It is the IPSS total only when all seven are answered.
  const complete = scores.every((score) => score !== null && score !== undefined);
  const ipssCategoryLabel = complete || answeredTotal > 7 ? ipssCategory(answeredTotal) : '';

  return {
    ipssScore: complete ? answeredTotal : null,
    ipssCategoryLabel,
    provisional: !complete && ipssCategoryLabel !== '',
    answeredTotal,
    firedRules
  };
}

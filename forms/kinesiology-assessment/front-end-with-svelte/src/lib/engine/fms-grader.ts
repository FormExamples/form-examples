import type { AssessmentData, FiredRule, RiskBand } from './types';
import { scorePatterns } from './fms-rules';
import { fmsCategory, riskBand } from './utils';

/**
 * Pure function: calculates the FMS score from patient movement screen data.
 * Returns the total score (0-21), its category label, and fired rules
 * for each pattern that contributed to the score.
 *
 *    0-14 = Increased injury risk (published threshold)
 *   15-17 = Moderate injury risk
 *   18-21 = Low injury risk
 *
 * For bilateral patterns (hurdle step, in-line lunge, shoulder mobility,
 * active straight leg raise, rotary stability), the lower of the left/right
 * scores is used. Pain during a movement, or on its clearing test, sets that
 * pattern to 0.
 */
export function gradeFMS(data: AssessmentData): {
  totalScore: number | null;
  highestPossibleScore: number;
  fmsCategoryLabel: string;
  riskBand: RiskBand;
  provisional: boolean;
  unansweredCount: number;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const patterns = scorePatterns(data.fmsPatterns);

  for (const { definition, score, zeroedBy } of patterns) {
    if (score === null) continue;
    let description = definition.description;
    if (zeroedBy === 'pain') description = `Pain during ${definition.pattern} - score set to 0`;
    if (zeroedBy === 'clearing') {
      description = `Pain on the clearing test for ${definition.pattern} - score set to 0`;
    }
    firedRules.push({ id: definition.id, pattern: definition.pattern, description, score });
  }

  // A lower score is worse, so an incomplete screen is judged on the highest score
  // still possible. That can prove a raised risk, but it cannot prove a low one.
  const unansweredCount = patterns.filter((p) => !p.complete).length;
  const highestPossibleScore = patterns.reduce((sum, p) => sum + p.highest, 0);
  const complete = unansweredCount === 0;
  const best = riskBand(highestPossibleScore);
  const band = complete || best !== 'low-risk' ? best : '';

  return {
    totalScore: complete ? highestPossibleScore : null,
    highestPossibleScore,
    fmsCategoryLabel: band === '' ? '' : fmsCategory(highestPossibleScore),
    riskBand: band,
    provisional: !complete && band !== '',
    unansweredCount,
    firedRules
  };
}

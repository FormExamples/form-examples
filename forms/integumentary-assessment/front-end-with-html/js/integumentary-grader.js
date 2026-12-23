import { bradenRules } from './rules.js';

// Braden Scale grader. Pure functions: take an `AssessmentData` object,
// return the total Braden score (6-23, null until all six subscales are
// answered), the `RiskLevel`, and the list of fired subscales.
//
// Risk-level cutoffs (Braden total score, lower = higher risk):
//   <=  9  -> Very High Risk
//   10-12  -> High Risk
//   13-14  -> Moderate Risk
//   15-18  -> Mild Risk
//   19-23  -> No Risk

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').RiskLevel} RiskLevel
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Classify a numeric Braden score (6-23) into a risk level.
 * @param {number} score
 * @returns {RiskLevel}
 */
function classifyBradenScore(score) {
  if (score <= 9) return 'very-high-risk';
  if (score <= 12) return 'high-risk';
  if (score <= 14) return 'moderate-risk';
  if (score <= 18) return 'mild-risk';
  return 'no-risk';
}

/**
 * Friendly label for a RiskLevel.
 * @param {RiskLevel} level
 */
function riskLevelLabel(level, provisional = false) {
  const prefix = provisional ? 'At least ' : '';
  switch (level) {
    case 'very-high-risk':
      return 'Very High Risk';
    case 'high-risk':
      return `${prefix}High Risk`;
    case 'moderate-risk':
      return `${prefix}Moderate Risk`;
    case 'mild-risk':
      return `${prefix}Mild Risk`;
    case 'no-risk':
      return 'No Risk';
    default:
      return 'Incomplete';
  }
}

/** The Braden total as text; a maximum while subscales are missing. */
function bradenScoreText(
  bradenScore,
  bradenHighestPossible
) {
  if (bradenScore !== null) return `${bradenScore} / 23`;
  return bradenHighestPossible < 23 ? `At most ${bradenHighestPossible} / 23` : 'Incomplete';
}

/**
 * CSS class hint for the risk-level badge.
 * @param {RiskLevel} level
 */
function riskLevelClass(level) {
  switch (level) {
    case 'very-high-risk': return 'risk-very-high';
    case 'high-risk': return 'risk-high';
    case 'moderate-risk': return 'risk-moderate';
    case 'mild-risk': return 'risk-mild';
    case 'no-risk': return 'risk-no';
    default: return '';
  }
}

/**
 * Evaluate the 6-subscale Braden Scale against the supplied assessment data
 * and produce the total score plus per-subscale audit trail.
 *
 * A low score is a high risk, so an unanswered subscale can only lower the total. The band of
 * the highest possible total is a minimum risk; "No Risk" is withheld until all six are answered.
 *
 * @param {AssessmentData} data
 * @returns {{ bradenScore: number | null, bradenHighestPossible: number, riskLevel: RiskLevel, provisional: boolean, answeredCount: number, firedRules: FiredRule[] }}
 */
function calculateBraden(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  let totalScore = 0;
  let answeredCount = 0;

  for (const rule of bradenRules) {
    try {
      const score = rule.evaluate(data);
      if (score > 0) {
        answeredCount++;
        totalScore += score;
        firedRules.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          score,
          maxScore: rule.maxScore
        });
      }
    } catch (e) {
      console.warn(`Braden rule ${rule.id} evaluation failed:`, e);
    }
  }

  const complete = answeredCount === bradenRules.length;
  const bradenHighestPossible =
    totalScore +
    bradenRules
      .filter((rule) => !(rule.evaluate(data) > 0))
      .reduce((sum, rule) => sum + rule.maxScore, 0);
  const band = classifyBradenScore(bradenHighestPossible);
  const riskLevel = !complete && band === 'no-risk' ? '' : band;

  return {
    bradenScore: complete ? totalScore : null,
    bradenHighestPossible,
    riskLevel,
    provisional: !complete && riskLevel !== '' && riskLevel !== 'very-high-risk', answeredCount, firedRules };
}

export { classifyBradenScore, bradenScoreText, riskLevelLabel, riskLevelClass, calculateBraden };

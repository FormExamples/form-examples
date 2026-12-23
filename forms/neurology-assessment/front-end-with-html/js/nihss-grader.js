import { nihssRules } from './nihss-rules.js';

// NIHSS (National Institutes of Health Stroke Scale) grader. Pure
// functions: take an `AssessmentData` object, return the total NIHSS
// score (0-42), the severity label, and the list of items that scored
// > 0 (the "fired rules" audit trail).
//
// Severity cutoffs (NIHSS total score, 0-42):
//   0           -> No stroke symptoms
//   1-4         -> Minor stroke
//   5-15        -> Moderate stroke
//   16-20       -> Moderate to severe stroke
//   21-42       -> Severe stroke

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * NIHSS severity label based on total score.
 * @param {number} score
 * @returns {string}
 */
function nihssSeverityLabel(score) {
  if (score === 0) return 'No stroke symptoms';
  if (score <= 4) return 'Minor stroke';
  if (score <= 15) return 'Moderate stroke';
  if (score <= 20) return 'Moderate to severe stroke';
  return 'Severe stroke';
}

/** Score for display: "N / 42", "At least N / 42", or "Incomplete". */
function nihssScoreDisplay(score, minimumScore) {
  if (score !== null) return `${score} / 42`;
  return minimumScore > 0 ? `At least ${minimumScore} / 42` : 'Incomplete';
}

/** Severity for display, marked "At least" while an unscored item could raise it. */
function nihssSeverityDisplay(severity, provisional) {
  if (severity === '') return 'Incomplete';
  return provisional ? `At least: ${severity}` : severity;
}

/**
 * CSS class hint for the severity badge.
 * @param {number | null} total
 * @param {number} score  points from the scored items
 * @returns {string}
 */
function nihssSeverityClass(total, score) {
  if (total === null && score === 0) return '';
  if (score === 0) return 'severity-none';
  if (score <= 4) return 'severity-minor';
  if (score <= 15) return 'severity-moderate';
  if (score <= 20) return 'severity-mod-sev';
  return 'severity-severe';
}

/**
 * Evaluate the 15-item NIHSS against the supplied assessment data and
 * produce the total score plus per-item audit trail.
 *
 * @param {AssessmentData} data
 * @returns {{ nihssScore: (number|null), minimumScore: number, nihssSeverity: string,
 *             provisional: boolean, firedRules: FiredRule[] }}
 */
function calculateNIHSS(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  let minimumScore = 0;
  let complete = true;

  for (const rule of nihssRules) {
    const score = rule.evaluate(data);
    // null means not scored: a blank item is never read as 0.
    if (score === null) {
      complete = false;
      continue;
    }
    minimumScore += score;
    if (score > 0) {
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        score
      });
    }
  }

  // "No stroke symptoms" needs all 15 items; a higher band shows as soon as it is
  // reached, and only the highest cannot be raised by the rest.
  const nihssScore = complete ? minimumScore : null;
  const nihssSeverity = complete || minimumScore > 0 ? nihssSeverityLabel(minimumScore) : '';
  const provisional = !complete && minimumScore > 0 && minimumScore <= 20;
  return { nihssScore, minimumScore, nihssSeverity, provisional, firedRules };
}

export { nihssSeverityLabel, nihssScoreDisplay, nihssSeverityDisplay, nihssSeverityClass, calculateNIHSS };

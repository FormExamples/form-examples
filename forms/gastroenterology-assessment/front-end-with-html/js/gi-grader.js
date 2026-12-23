import { giRules, missingAnswers } from './gi-rules.js';
import { severityLevelFromScore } from './types.js';

// Pure GI grader. Evaluates all GI scoring rules against patient data and
// returns the composite severity score, severity level, and the per-rule
// audit trail. Mirrors the SvelteKit `gi-grader.ts` engine.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').SeverityLevel} SeverityLevel
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * @param {AssessmentData} data
 * @returns {{ severityScore: number | null, partialScore: number, severityLevel: SeverityLevel | '', provisional: boolean, firedRules: FiredRule[] }}
 */
function calculateGISeverity(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  for (const rule of giRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          points: rule.points
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue scoring
      console.warn(`GI rule ${rule.id} evaluation failed:`, e);
    }
  }

  const partialScore = firedRules.reduce((sum, r) => sum + r.points, 0);
  const level = severityLevelFromScore(partialScore);

  // A missing answer can only add points: very severe is final, mild to severe are
  // minimums, and minimal is withheld.
  const complete = missingAnswers(data).length === 0;
  const severityLevel = !complete && level === 'minimal' ? '' : level;

  return {
    severityScore: complete ? partialScore : null,
    partialScore,
    severityLevel,
    provisional: !complete && severityLevel !== '' && severityLevel !== 'very-severe',
    firedRules
  };
}

export { calculateGISeverity };

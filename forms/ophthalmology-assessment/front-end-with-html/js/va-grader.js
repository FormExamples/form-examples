import { snellenToDecimal } from './types.js';
import { unansweredVisionItems, vaRules } from './va-rules.js';

// Visual Acuity grader. Pure functions: take an `AssessmentData` object,
// evaluate every VA rule, and return the worst grade plus the list of fired
// rules. Mirrors `src/lib/engine/va-grader.ts`.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').VAGrade} VAGrade
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/** VA grade severity ordering for comparison. */
const gradeOrder = {
  '': 0,
  normal: 0,
  mild: 1,
  moderate: 2,
  severe: 3,
  blindness: 4
};

/**
 * Evaluate every rule against the supplied data and return the worst grade
 * plus the list of fired rules.
 *
 * @param {AssessmentData} data
 * @returns {{ vaGrade: VAGrade, firedRules: FiredRule[] }}
 */
function calculateVisualAcuityGrade(data) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  for (const rule of vaRules) {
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
      console.warn(`VA rule ${rule.id} evaluation failed:`, e);
    }
  }

  /** @type {VAGrade} */
  let worst = 'normal';
  if (firedRules.length > 0) {
    worst = firedRules.reduce((max, rule) => {
      return gradeOrder[rule.grade] > gradeOrder[max] ? rule.grade : max;
    }, /** @type {VAGrade} */ ('normal'));
  }

  // Findings other than acuity reach "moderate" at most, so a moderate grade can
  // only get worse while neither eye has a readable acuity.
  const va = data.visualAcuity;
  const noAcuity =
    snellenToDecimal(va.distanceVaRightCorrected) === null &&
    snellenToDecimal(va.distanceVaLeftCorrected) === null;
  const incomplete = unansweredVisionItems(data).length > 0;
  const provisional = (incomplete && worst === 'mild') || (noAcuity && worst === 'moderate');
  const vaGrade = incomplete && worst === 'normal' ? '' : worst;

  return { vaGrade, provisional, firedRules };
}

export { calculateVisualAcuityGrade };

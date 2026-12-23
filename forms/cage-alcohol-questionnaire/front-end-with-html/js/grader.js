import { cageRules } from './rules.js';

// CAGE grader. Pure functions: take an `AssessmentData` object, evaluate the
// four criterion rules in `cageRules`, award 0 or 1 point each, sum the total
// (0-4), and derive the result band against the >= 2 positive-screen cut-off.
//
// Grading algorithm (spec §4):
//   each item point = 1 for "yes", 0 for "no", null when unanswered
//   minimumScore = number of "yes" answers
//   cageScore    = minimumScore when every item is answered, else null
//   resultBand   = minimumScore >= 2 ? 'positive' : minimumScore == 1 ? 'low'
//                : an item is unanswered ? '' : 'negative'
//   provisional  = 'low' while an unanswered item could make it 'positive'
//   thresholdMet = 'yes' at minimumScore >= 2; '' while undecided; else 'no'
//
// `flags.js` names the unanswered items separately.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').ResultBand} ResultBand
 * @typedef {import('./types.js').FiredCriterion} FiredCriterion
 */

/**
 * Evaluate the four CAGE criterion rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredCriterion[]}
 */
function evaluateCriteria(data) {
  /** @type {FiredCriterion[]} */
  const fired = [];
  for (const rule of cageRules) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          criterion: rule.criterion,
          points: rule.points,
          category: rule.category,
          description: rule.description
        });
      }
    } catch (e) {
      console.warn(`CAGE rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full CAGE grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ cutDownPoint: 0|1|null, annoyedPoint: 0|1|null,
 *             guiltyPoint: 0|1|null, eyeOpenerPoint: 0|1|null,
 *             cageScore: number|null, minimumScore: number,
 *             resultBand: ResultBand|'', provisional: boolean,
 *             thresholdMet: 'yes'|'no'|'', firedCriteria: FiredCriterion[] }}
 */
function calculateCageGrade(data) {
  const firedCriteria = evaluateCriteria(data);
  // null marks an unanswered item: it is not a "no".
  const pointFor = (criterion, answer) =>
    answer === '' ? null : firedCriteria.some((f) => f.criterion === criterion) ? 1 : 0;

  const { cutDown, annoyed, guilty, eyeOpener } = data.criteria;
  const cutDownPoint = pointFor('cut-down', cutDown);
  const annoyedPoint = pointFor('annoyed', annoyed);
  const guiltyPoint = pointFor('guilty', guilty);
  const eyeOpenerPoint = pointFor('eye-opener', eyeOpener);

  const points = [cutDownPoint, annoyedPoint, guiltyPoint, eyeOpenerPoint];
  const unanswered = points.filter((p) => p === null).length;
  // The lowest total still possible, given the unanswered items.
  const minimumScore = points.filter((p) => p === 1).length;
  const cageScore = unanswered === 0 ? minimumScore : null;

  // An incomplete screen never reports "negative", and never hides a raised
  // result: it reports the least severe band still possible.
  /** @type {ResultBand | ''} */
  const resultBand =
    minimumScore >= 2 ? 'positive' : minimumScore === 1 ? 'low' : unanswered > 0 ? '' : 'negative';
  const provisional = resultBand === 'low' && unanswered > 0;
  /** @type {'yes' | 'no' | ''} */
  const thresholdMet = minimumScore >= 2 ? 'yes' : unanswered > 0 ? '' : 'no';

  // Record the derived result-band decision as a `total` audit row, mirroring
  // the grade_rule table's `total` parameter.
  const atLeast = unanswered > 0 ? 'at least ' : '';
  firedCriteria.push({
    id: 'R-TOTAL-BAND-01',
    criterion: 'total',
    points: 0,
    category: 'total-band',
    description:
      minimumScore >= 2
        ? `CAGE ${atLeast}${minimumScore} of 4 (>= 2) — positive screen`
        : unanswered > 0
          ? `CAGE incomplete — ${unanswered} of 4 items unanswered, ${minimumScore} positive so far`
          : minimumScore === 1
            ? 'CAGE 1 of 4 — one positive item; below the standard cut-off'
            : 'CAGE 0 of 4 — no positive items'
  });

  return {
    cutDownPoint,
    annoyedPoint,
    guiltyPoint,
    eyeOpenerPoint,
    cageScore,
    minimumScore,
    resultBand,
    provisional,
    thresholdMet,
    firedCriteria
  };
}

export { evaluateCriteria, calculateCageGrade };

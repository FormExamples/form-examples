import { centorRules } from './rules.js';

// Centor grader. Pure functions: take an `AssessmentData` object, evaluate the
// four criterion rules in `centorRules`, award 0 or 1 point each, sum the Centor
// total (0-4), apply the McIsaac age modifier, and derive the modified score and
// risk band.
//
// Grading algorithm (spec §4):
//   tonsillarExudatePoint = tonsillarExudate == 'yes'            ? 1 : 0
//   tenderNodesPoint      = tenderAnteriorCervicalNodes == 'yes' ? 1 : 0
//   feverPoint            = feverOver38 == 'yes'
//                           || (measuredTemperatureCelsius != null && > 38.0) ? 1 : 0
//   coughAbsentPoint      = absenceOfCough == 'yes'              ? 1 : 0
//   centorScore  = sum (0..4)
//   ageModifier  = 3..14 ? +1 : 15..44 ? 0 : >=45 ? -1 : null (missing, or under 3)
//   mcIsaacScore = centorScore + ageModifier   (-1..5)
//   riskBand     = mcIsaacScore <= 1 ? 'low' : mcIsaacScore <= 3 ? 'moderate' : 'high'
//
// An unanswered criterion has no point (null). While one, or the age, is missing,
// "low" is withheld (mcIsaacScore null, riskBand ''); a band that no missing answer
// can bring down is given as provisional (complete false). Banding uses the McIsaac score so
// the age-related probability is reflected; the original Centor total is
// retained alongside.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').RiskBand} RiskBand
 * @typedef {import('./types.js').FiredCriterion} FiredCriterion
 */

/**
 * Compute the McIsaac age modifier for a whole-year age.
 * +1 for ages 3-14, -1 for ages >= 45, 0 for 15-44, and null when the age is
 * missing or under 3, for which McIsaac gives no modifier.
 * @param {number | null} ageYears
 * @returns {-1 | 0 | 1 | null}
 */
function ageModifierFor(ageYears) {
  if (ageYears === null || ageYears === undefined || ageYears < 3) return null;
  if (ageYears >= 3 && ageYears <= 14) return 1;
  if (ageYears >= 45) return -1;
  return 0;
}

/**
 * Evaluate the four Centor criterion rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredCriterion[]}
 */
function evaluateCriteria(data) {
  /** @type {FiredCriterion[]} */
  const fired = [];
  for (const rule of centorRules) {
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
      console.warn(`Centor rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full Centor / McIsaac grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ tonsillarExudatePoint: 0|1|null, tenderNodesPoint: 0|1|null,
 *             feverPoint: 0|1|null, coughAbsentPoint: 0|1|null,
 *             centorScore: number|null, ageModifier: -1|0|1|null, complete: boolean,
 *             mcIsaacScore: number|null, riskBand: RiskBand,
 *             firedCriteria: FiredCriterion[] }}
 */
function calculateCentorGrade(data) {
  const firedCriteria = evaluateCriteria(data);
  const has = (criterion) => firedCriteria.some((f) => f.criterion === criterion);

  // An unanswered criterion has no point (null): it is not a "no". Fever is
  // answered by either the yes/no question or a measured temperature.
  const pointFor = (criterion, answered) =>
    answered ? (has(criterion) ? 1 : 0) : null;
  const tonsillarExudatePoint = pointFor(
    'tonsillar-exudate',
    data.exudate.tonsillarExudate !== ''
  );
  const tenderNodesPoint = pointFor('tender-nodes', data.nodes.tenderAnteriorCervicalNodes !== '');
  const feverPoint = pointFor(
    'fever',
    data.fever.feverOver38 !== '' || data.fever.measuredTemperatureCelsius !== null
  );
  const coughAbsentPoint = pointFor('cough-absent', data.cough.absenceOfCough !== '');

  const points = [tonsillarExudatePoint, tenderNodesPoint, feverPoint, coughAbsentPoint];
  const pointsSoFar = points.reduce((sum, p) => sum + (p ?? 0), 0);
  const criteriaComplete = points.every((p) => p !== null);
  const centorScore = criteriaComplete ? pointsSoFar : null;

  const ageYears = data.identification.ageYears;
  const ageModifier = ageModifierFor(ageYears);
  const complete = criteriaComplete && ageYears !== null;
  // McIsaac gives no modifier under 3 years, so there is no score to give.
  const underThree = ageYears !== null && ageYears < 3;

  // Lowest score still possible: a missing criterion could add nothing, and a
  // missing age could take 1 away. "Low" is given only for a full assessment; a
  // band that no missing answer can bring down stands, as provisional.
  const lowestScore = pointsSoFar + (ageModifier ?? -1);
  const withheld = underThree || (!complete && lowestScore <= 1);
  const mcIsaacScore = withheld ? null : lowestScore;
  const riskBand = withheld
    ? ''
    : lowestScore <= 1
      ? 'low'
      : lowestScore <= 3
        ? 'moderate'
        : 'high';

  // Record the age modifier as an audit row, mirroring the grade_rule table's
  // `age-modifier` criterion.
  if (ageModifier !== null) {
    firedCriteria.push({
      id: 'R-AGE-MODIFIER-01',
      criterion: 'age-modifier',
      points: ageModifier,
      category: 'mcisaac-modifier',
      description:
        ageModifier > 0
          ? 'Age 3–14 — McIsaac age modifier +1'
          : ageModifier < 0
            ? 'Age 45 or over — McIsaac age modifier −1'
            : 'Age 15–44 — McIsaac age modifier 0'
    });
  }

  // Record the derived risk-band decision as a `band` audit row, mirroring the
  // grade_rule table's `band` criterion.
  if (riskBand !== '') {
    firedCriteria.push({
      id: 'R-BAND-01',
      criterion: 'band',
      points: 0,
      category: 'risk-band',
      description:
        riskBand === 'high'
          ? 'McIsaac 4–5 — high probability of streptococcal pharyngitis'
          : riskBand === 'moderate'
            ? 'McIsaac 2–3 — moderate probability of streptococcal pharyngitis'
            : 'McIsaac ≤ 1 — low probability of streptococcal pharyngitis'
    });
  }

  return {
    tonsillarExudatePoint,
    tenderNodesPoint,
    feverPoint,
    coughAbsentPoint,
    centorScore,
    ageModifier,
    mcIsaacScore,
    riskBand,
    complete,
    firedCriteria
  };
}

export { ageModifierFor, evaluateCriteria, calculateCentorGrade };

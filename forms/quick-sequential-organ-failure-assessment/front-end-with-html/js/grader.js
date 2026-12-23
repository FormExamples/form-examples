import { qsofaRules } from './rules.js';

// qSOFA grader. Pure functions: take an `AssessmentData` object, evaluate the
// three criterion rules in `qsofaRules`, award 0 or 1 point each, sum the total
// (0-3), and derive the risk band with the >= 2 escalation threshold.
//
// Grading algorithm (spec §4):
//   respiratoryRatePoint       = respiratoryRate      != null && >= 22  ? 1 : 0
//   mentationPoint             = (GCS != null && GCS < 15) || altered=='yes' ? 1 : 0
//   systolicBloodPressurePoint = systolicBloodPressure != null && <= 100 ? 1 : 0
//   qsofaScore = sum (0..3)
//   riskBand   = qsofaScore >= 2 ? 'higher' : 'lower'
//
// A criterion whose observation is missing has no point (null). While one is
// missing, a score below 2 is withheld (qsofaScore null, riskBand ''): one or
// more missing criteria could still make the screen positive. A score of 2 or 3
// already is positive, and is given as provisional (complete false).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').RiskBand} RiskBand
 * @typedef {import('./types.js').FiredCriterion} FiredCriterion
 */

/**
 * Evaluate the three qSOFA criterion rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredCriterion[]}
 */
function evaluateCriteria(data) {
  /** @type {FiredCriterion[]} */
  const fired = [];
  for (const rule of qsofaRules) {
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
      console.warn(`qSOFA rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full qSOFA grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ respiratoryRatePoint: 0|1, mentationPoint: 0|1,
 *             systolicBloodPressurePoint: 0|1, qsofaScore: 0|1|2|3,
 *             riskBand: RiskBand, thresholdMet: ('yes'|'no'),
 *             firedCriteria: FiredCriterion[] }}
 */
function calculateQsofaGrade(data) {
  const firedCriteria = evaluateCriteria(data);
  const has = (criterion) =>
    firedCriteria.some((f) => f.criterion === criterion);

  // A criterion whose observation is missing has no point: it is not negative.
  const point = (criterion, recorded) =>
    has(criterion) ? 1 : recorded ? 0 : null;
  const respiratoryRatePoint = point('respiratory-rate', data.respiratory.respiratoryRate !== null);
  const mentationPoint = point(
    'mentation',
    data.mentation.glasgowComaScale !== null || data.mentation.mentationAltered !== ''
  );
  const systolicBloodPressurePoint = point(
    'systolic-blood-pressure',
    data.circulation.systolicBloodPressure !== null
  );
  const points = [respiratoryRatePoint, mentationPoint, systolicBloodPressurePoint];
  const complete = points.every((p) => p !== null);

  // Positive criteria so far. While one is unrecorded this is the lowest score
  // still possible, so a "lower" band is withheld and a positive screen stands.
  const positives = points.filter((p) => p === 1).length;
  const withheld = !complete && positives < 2;
  const qsofaScore = withheld ? null : positives;
  const riskBand = withheld ? '' : positives >= 2 ? 'higher' : 'lower';
  const thresholdMet = withheld ? '' : positives >= 2 ? 'yes' : 'no';

  // Record the derived risk-band decision as a `band` audit row, mirroring the
  // grade_rule table's `band` criterion.
  if (!withheld) {
    firedCriteria.push({
      id: 'R-BAND-01',
      criterion: 'band',
      points: 0,
      category: 'risk-band',
      description:
        positives >= 2
          ? 'qSOFA >= 2 — positive screen; higher risk band'
          : 'qSOFA < 2 — negative screen; lower risk band'
    });
  }

  return {
    respiratoryRatePoint,
    mentationPoint,
    systolicBloodPressurePoint,
    qsofaScore,
    riskBand,
    thresholdMet,
    complete,
    firedCriteria
  };
}

export { evaluateCriteria, calculateQsofaGrade };

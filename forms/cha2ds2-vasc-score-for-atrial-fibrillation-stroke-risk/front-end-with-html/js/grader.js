import { cha2ds2VascRules, missingInputs } from './rules.js';

// CHA2DS2-VASc grader. Pure functions: take an `AssessmentData` object,
// evaluate the eight criterion rules in `cha2ds2VascRules`, award their
// weighted points, sum the total (0-9), and derive the risk band, the
// looked-up annual stroke rate, and the anticoagulation recommendation.
//
// Grading algorithm (spec §4):
//   congestiveHeartFailurePoint = congestiveHeartFailure == 'yes'        ? 1 : 0
//   hypertensionPoint           = hypertension == 'yes'                  ? 1 : 0
//   diabetesPoint               = diabetes == 'yes'                      ? 1 : 0
//   strokePoint                 = priorStrokeTiaThromboembolism == 'yes' ? 2 : 0
//   vascularDiseasePoint        = vascularDisease == 'yes'               ? 1 : 0
//   agePoint = ageYears == null ? 0 : ageYears >= 75 ? 2 : ageYears >= 65 ? 1 : 0
//   sexPoint                    = sex == 'female'                        ? 1 : 0
//   cha2ds2VascScore = sum (0..9)
//   riskBand = (score - sexPoint == 0) low | (score == 1) intermediate
//            | otherwise high
//   annualStrokeRatePercent = LOOKUP[score]
//
// An unanswered criterion scores 0 in `minimumScore`, the least severe result
// still possible. The total and rate are null, and a low band is withheld (''),
// until every criterion is answered.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').RiskBand} RiskBand
 * @typedef {import('./types.js').AnticoagulationRecommendation} AnticoagulationRecommendation
 * @typedef {import('./types.js').FiredCriterion} FiredCriterion
 */

// Adjusted annual ischaemic-stroke rate (%) indexed by total score 0-9
// (Lip et al., Stroke 2010;41:2731-2738).
const ANNUAL_STROKE_RATE_PERCENT = [0, 1.3, 2.2, 3.2, 4.0, 6.7, 9.8, 9.6, 6.7, 15.2];

/**
 * Evaluate the eight criterion rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredCriterion[]}
 */
function evaluateCriteria(data) {
  /** @type {FiredCriterion[]} */
  const fired = [];
  for (const rule of cha2ds2VascRules) {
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
      console.warn(`CHA2DS2-VASc rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the age point (mutually-exclusive bands: >= 75 → 2, 65-74 → 1).
 * @param {number | null} ageYears
 * @returns {0 | 1 | 2}
 */
function calculateAgePoint(ageYears) {
  if (ageYears === null || ageYears === undefined) return 0;
  if (ageYears >= 75) return 2;
  if (ageYears >= 65) return 1;
  return 0;
}

/**
 * Compute the full CHA2DS2-VASc grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ congestiveHeartFailurePoint: 0|1, hypertensionPoint: 0|1,
 *             agePoint: 0|1|2, diabetesPoint: 0|1, strokePoint: 0|2,
 *             vascularDiseasePoint: 0|1, sexPoint: 0|1,
 *             cha2ds2VascScore: number | null, minimumScore: number,
 *             complete: boolean, provisional: boolean, riskBand: RiskBand,
 *             annualStrokeRatePercent: number | null,
 *             anticoagulationRecommendation: AnticoagulationRecommendation,
 *             firedCriteria: FiredCriterion[] }}
 */
function calculateCha2ds2VascGrade(data) {
  const firedCriteria = evaluateCriteria(data);

  const congestiveHeartFailurePoint =
    data.cardiac.congestiveHeartFailure === 'yes' ? 1 : 0;
  const hypertensionPoint = data.cardiac.hypertension === 'yes' ? 1 : 0;
  const agePoint = calculateAgePoint(data.identification.ageYears);
  const diabetesPoint = data.metabolic.diabetes === 'yes' ? 1 : 0;
  const strokePoint =
    data.metabolic.priorStrokeTiaThromboembolism === 'yes' ? 2 : 0;
  const vascularDiseasePoint = data.cardiac.vascularDisease === 'yes' ? 1 : 0;
  const sexPoint = data.identification.sex === 'female' ? 1 : 0;

  const minimumScore =
    congestiveHeartFailurePoint +
    hypertensionPoint +
    agePoint +
    diabetesPoint +
    strokePoint +
    vascularDiseasePoint +
    sexPoint;

  const complete = missingInputs(data).length === 0;
  const cha2ds2VascScore = complete ? minimumScore : null;

  /** @type {RiskBand} */
  let riskBand;
  if (minimumScore - sexPoint === 0) {
    // No risk factor apart from the sex category, which does not count alone.
    riskBand = complete ? 'low' : '';
  } else if (minimumScore === 1) {
    riskBand = 'intermediate';
  } else {
    riskBand = 'high';
  }
  const provisional = !complete && riskBand !== '';

  /** @type {AnticoagulationRecommendation} */
  const anticoagulationRecommendation =
    riskBand === ''
      ? ''
      : riskBand === 'low'
        ? 'none'
        : riskBand === 'intermediate'
          ? 'consider'
          : 'recommended';

  // A rate belongs to one total, so there is none until the total is final.
  const annualStrokeRatePercent =
    cha2ds2VascScore === null ? null : ANNUAL_STROKE_RATE_PERCENT[cha2ds2VascScore];

  // Record the derived risk-band decision as a `risk-band` audit row, mirroring
  // the grade_rule table's `risk-band` criterion.
  if (riskBand !== '') {
    firedCriteria.push({
      id: 'R-RISK-BAND-01',
      criterion: 'risk-band',
      points: 0,
      category: 'risk-band',
      description: complete
        ? `CHA2DS2-VASc ${cha2ds2VascScore} of 9 — ${riskBand} risk; ` +
          `estimated annual stroke rate ${annualStrokeRatePercent}%`
        : `CHA2DS2-VASc at least ${minimumScore} of 9 — at least ${riskBand} risk`
    });
  }

  return {
    congestiveHeartFailurePoint,
    hypertensionPoint,
    agePoint,
    diabetesPoint,
    strokePoint,
    vascularDiseasePoint,
    sexPoint,
    cha2ds2VascScore,
    minimumScore,
    complete,
    provisional,
    riskBand,
    annualStrokeRatePercent,
    anticoagulationRecommendation,
    firedCriteria
  };
}

export { evaluateCriteria, calculateAgePoint, calculateCha2ds2VascGrade, ANNUAL_STROKE_RATE_PERCENT };

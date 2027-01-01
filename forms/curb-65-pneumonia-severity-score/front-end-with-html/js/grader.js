import { curb65Rules } from './rules.js';

// CURB-65 grader. Pure functions: take an `AssessmentData` object, evaluate the
// five criterion rules in `curb65Rules`, award 0 or 1 point each, sum the total,
// and derive the mortality-risk band and recommended site-of-care disposition.
//
// Grading algorithm (spec §4):
//   confusionScore        = confusionPresent === 'yes'                    ? 1 : 0
//   ureaScore             = ureaMeasured && ureaMmolL   > 7               ? 1 : 0
//   respiratoryRateScore  = respiratoryRate            >= 30              ? 1 : 0
//   bloodPressureScore    = (systolicBp < 90) || (diastolicBp <= 60)      ? 1 : 0
//   ageScore              = ageYears                   >= 65              ? 1 : 0
//   curb65Score = C + U + R + B + A65 (0-5)
//   riskBand    = curb65Score 0-1 low, 2 intermediate, 3-5 high
//
// CRB-65: when serum urea was not measured (ureaMeasured 'no'), the urea criterion
// is dropped and the four-criterion total (0-4) is banded on its own scale (0 low,
// 1-2 intermediate, 3-4 high). Then `crb65Score` holds the total and
// `curb65Score` is null; `totalScore` / `scoreVariant` reflect whichever applies.
//
// A criterion that is not recorded has no point (null). While one is missing, a
// low band is withheld (riskBand '', totalScore null) and a higher band already
// reached is given as provisional (complete false). That includes urea said to be
// measured with no value entered.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').RiskBand} RiskBand
 * @typedef {import('./types.js').ScoreVariant} ScoreVariant
 * @typedef {import('./types.js').Disposition} Disposition
 * @typedef {import('./types.js').FiredCriterion} FiredCriterion
 */

/**
 * Evaluate the five CURB-65 criterion rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredCriterion[]}
 */
function evaluateCriteria(data) {
  /** @type {FiredCriterion[]} */
  const fired = [];
  for (const rule of curb65Rules) {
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
      console.warn(`CURB-65 rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/** Recommended-setting prose for a band. */
function recommendedSettingFor(band) {
  switch (band) {
    case 'low':
      return 'Consider treatment at home / outpatient management.';
    case 'intermediate':
      return 'Consider short-stay inpatient care or hospital-supervised outpatient treatment.';
    case 'high':
      return 'Hospitalise and manage as severe community-acquired pneumonia; for scores 4-5 assess for intensive-care / HDU admission.';
    default:
      return 'Record the missing criteria and re-score before deciding the site of care.';
  }
}

/** @returns {Disposition} */
function dispositionFor(band) {
  switch (band) {
    case 'low': return 'home-outpatient';
    case 'intermediate': return 'short-stay-supervised';
    case 'high': return 'hospital-admission';
    default: return '';
  }
}

/** Band a CURB-65 total (0-5): 0-1 low, 2 intermediate, 3-5 high. */
function bandCurb65(score) {
  if (score >= 3) return 'high';
  if (score === 2) return 'intermediate';
  return 'low';
}

/** Band a CRB-65 total (0-4): 0 low, 1-2 intermediate, 3-4 high. */
function bandCrb65(score) {
  if (score >= 3) return 'high';
  if (score >= 1) return 'intermediate';
  return 'low';
}

/**
 * Compute the full CURB-65 (or CRB-65 fallback) grade for the supplied data.
 * @param {AssessmentData} data
 * @returns {{ confusionScore: 0|1, ureaScore: 0|1, respiratoryRateScore: 0|1,
 *             bloodPressureScore: 0|1, ageScore: 0|1,
 *             curb65Score: number, crb65Score: number|null,
 *             totalScore: number, scoreVariant: ScoreVariant,
 *             riskBand: RiskBand, recommendedDisposition: Disposition,
 *             recommendedSetting: string,
 *             criteria: {confusion: boolean, urea: boolean, respiratoryRate: boolean, bloodPressure: boolean, ageOver65: boolean},
 *             firedCriteria: FiredCriterion[] }}
 */
function calculateCurb65Grade(data) {
  const firedCriteria = evaluateCriteria(data);
  const has = (criterion) =>
    firedCriteria.some((f) => f.criterion === criterion);

  // A criterion that is not recorded has no point (null): it is not negative.
  const point = (criterion, recorded) =>
    has(criterion) ? 1 : recorded ? 0 : null;

  // CURB-65 needs a urea value. CRB-65 is the published score for when urea was
  // not measured, so only that answer ("no") drops the criterion.
  const scoreVariant = data.urea.ureaMeasured === 'no' ? 'crb-65' : 'curb-65';
  const usesUrea = scoreVariant === 'curb-65';

  const confusionScore = point('confusion', data.confusion.confusionPresent !== '');
  const ureaScore = point(
    'urea',
    data.urea.ureaMeasured === 'yes' && data.urea.ureaMmolL !== null
  );
  const respiratoryRateScore = point('respiratory-rate', data.respiratory.respiratoryRate !== null);
  // One low reading scores the point; "not low" needs both readings.
  const bloodPressureScore = point(
    'blood-pressure',
    data.bloodPressure.systolicBp !== null && data.bloodPressure.diastolicBp !== null
  );
  const ageScore = point('age', data.age.ageYears !== null);

  const scored = [confusionScore, respiratoryRateScore, bloodPressureScore, ageScore];
  if (usesUrea) scored.push(ureaScore);
  const complete = scored.every((p) => p !== null);

  // Positive criteria so far: while one is missing, the lowest total still
  // possible. A "low" band is then withheld; a higher band already reached stands.
  const lowestTotal = scored.filter((p) => p === 1).length;
  const scoredBand = usesUrea ? bandCurb65(lowestTotal) : bandCrb65(lowestTotal);
  // A shocked or newly confused patient is never reported as low risk: the low
  // band advises treatment at home.
  const systolic = data.bloodPressure.systolicBp;
  const lowestBand =
    scoredBand === 'low' &&
    ((systolic !== null && systolic < 90) || data.confusion.confusionPresent === 'yes')
      ? 'intermediate'
      : scoredBand;
  const withheld = !complete && lowestBand === 'low';
  const totalScore = withheld ? null : lowestTotal;
  const curb65Score = usesUrea ? totalScore : null;
  const crb65Score = usesUrea ? null : totalScore;
  const riskBand = withheld ? '' : lowestBand;
  const recommendedSetting = recommendedSettingFor(riskBand);
  const recommendedDisposition = dispositionFor(riskBand);

  // Record the derived risk-band decision as a `band` audit row, mirroring the
  // grade_rule table's `band` criterion.
  if (!withheld) {
    const variantLabel = usesUrea ? 'CURB-65' : 'CRB-65';
    firedCriteria.push({
      id: 'R-BAND-01',
      criterion: 'band',
      points: 0,
      category: 'risk-band',
      description: `${variantLabel} score ${complete ? '' : 'at least '}${totalScore} — ${riskBand} risk band`
    });
  }

  return {
    confusionScore,
    ureaScore,
    respiratoryRateScore,
    bloodPressureScore,
    ageScore,
    curb65Score,
    crb65Score,
    totalScore,
    scoreVariant,
    riskBand,
    recommendedDisposition,
    recommendedSetting,
    complete,
    criteria: {
      confusion: confusionScore === 1,
      urea: ureaScore === 1,
      respiratoryRate: respiratoryRateScore === 1,
      bloodPressure: bloodPressureScore === 1,
      ageOver65: ageScore === 1
    },
    firedCriteria
  };
}

export { evaluateCriteria, calculateCurb65Grade };

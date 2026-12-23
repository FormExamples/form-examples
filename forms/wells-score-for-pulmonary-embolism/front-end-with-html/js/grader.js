import { wellsRules } from './rules.js';

// Wells PE grader. Pure functions: take an `AssessmentData` object, evaluate the
// seven weighted rules in `wellsRules`, award each present criterion its weight
// (+3, +1.5, or +1), sum the total (0..12.5), and derive the two-level (NICE
// NG158) and three-level (original Wells) bands plus the recommended pathway.
//
// Grading algorithm (spec §4):
//   wellsScore = sum of weighted points for each positive criterion   // 0..12.5
//   twoLevelBand      = wellsScore > 4 ? 'likely' : 'unlikely'
//   recommendedPathway = twoLevelBand == 'likely' ? 'ctpa' : 'd-dimer'
//   threeLevelBand    = wellsScore < 2 ? 'low'
//                     : wellsScore <= 6 ? 'moderate' : 'high'
//
// A criterion left blank ('') and a missing (null) heart rate have no points
// (null). While one is missing, "PE unlikely" is withheld (wellsScore null, bands
// and pathway ''); a band that no missing answer can bring down is given as
// provisional (complete false).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').TwoLevelBand} TwoLevelBand
 * @typedef {import('./types.js').ThreeLevelBand} ThreeLevelBand
 * @typedef {import('./types.js').RecommendedPathway} RecommendedPathway
 * @typedef {import('./types.js').FiredCriterion} FiredCriterion
 */

/**
 * Evaluate the seven Wells rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredCriterion[]}
 */
function evaluateCriteria(data) {
  /** @type {FiredCriterion[]} */
  const fired = [];
  for (const rule of wellsRules) {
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
      console.warn(`Wells PE rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full Wells PE grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {import('./types.js').GradingResult}
 */
function calculateWellsGrade(data) {
  const firedCriteria = evaluateCriteria(data);

  /** @type {Record<string, number>} */
  // An unanswered criterion, or an unmeasured heart rate, has no points (null):
  // it is not a "no".
  const answered = {
    'dvt-signs': data.criteria.dvtSigns !== '',
    'pe-most-likely': data.criteria.peMostLikely !== '',
    'heart-rate-over-100':
      typeof data.observations.heartRate === 'number' && !Number.isNaN(data.observations.heartRate),
    'immobilisation-surgery': data.criteria.immobilisationSurgery !== '',
    'previous-dvt-pe': data.criteria.previousDvtPe !== '',
    haemoptysis: data.criteria.haemoptysis !== '',
    malignancy: data.criteria.malignancy !== ''
  };
  const criterionPoints = {};
  // No criterion takes points away, so the sum so far is the lowest total still
  // possible.
  let lowestScore = 0;
  let complete = true;
  for (const rule of wellsRules) {
    const points = rule.evaluate(data) ? rule.points : 0;
    criterionPoints[rule.criterion] = answered[rule.criterion] ? points : null;
    lowestScore += points;
    if (!answered[rule.criterion]) complete = false;
  }

  // "PE unlikely" is given only for a full assessment. A band that no missing
  // answer can bring down stands, as provisional.
  const withheld = !complete && lowestScore <= 4;
  const wellsScore = withheld ? null : lowestScore;
  const twoLevelBand = withheld ? '' : lowestScore > 4 ? 'likely' : 'unlikely';
  const threeLevelBand =
    lowestScore > 6 ? 'high' : lowestScore >= 2 ? 'moderate' : complete ? 'low' : '';
  const recommendedPathway = withheld
    ? ''
    : twoLevelBand === 'likely'
      ? 'ctpa'
      : 'd-dimer';

  // Record the derived band decisions as audit rows, mirroring the grade_rule
  // table's two-level / three-level instruments.
  if (twoLevelBand !== '') {
    firedCriteria.push({
      id: 'R-TWO-LEVEL-BAND-01',
      criterion: 'two-level-band',
      points: 0,
      category: 'risk-band',
      description:
        twoLevelBand === 'likely'
          ? 'Wells > 4 — PE likely; arrange an immediate CTPA'
          : 'Wells <= 4 — PE unlikely; arrange a D-dimer test'
    });
  }
  if (threeLevelBand !== '') {
    firedCriteria.push({
      id: 'R-THREE-LEVEL-BAND-01',
      criterion: 'three-level-band',
      points: 0,
      category: 'risk-band',
      description:
        threeLevelBand === 'high'
          ? 'Wells > 6 — high probability (original three-level rule)'
          : threeLevelBand === 'moderate'
            ? 'Wells 2-6 — moderate probability (original three-level rule)'
            : 'Wells < 2 — low probability (original three-level rule)'
    });
  }

  return {
    criterionPoints,
    dvtSignsPoints: criterionPoints['dvt-signs'],
    peMostLikelyPoints: criterionPoints['pe-most-likely'],
    heartRatePoints: criterionPoints['heart-rate-over-100'],
    immobilisationSurgeryPoints: criterionPoints['immobilisation-surgery'],
    previousDvtPePoints: criterionPoints['previous-dvt-pe'],
    haemoptysisPoints: criterionPoints['haemoptysis'],
    malignancyPoints: criterionPoints['malignancy'],
    wellsScore,
    twoLevelBand,
    threeLevelBand,
    recommendedPathway,
    complete,
    firedCriteria
  };
}

export { evaluateCriteria, calculateWellsGrade };

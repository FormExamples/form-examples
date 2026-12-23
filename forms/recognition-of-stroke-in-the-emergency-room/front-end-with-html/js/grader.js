import { rosierRules } from './rules.js';

// ROSIER grader. Pure functions: take an `AssessmentData` object, evaluate the
// seven signed criterion rules in `rosierRules`, award -1 (mimic) or +1 (sign)
// each, sum the signed total (-2..+5), and derive the band with the strict > 0
// stroke-likely threshold.
//
// Grading algorithm (spec §4):
//   lossOfConsciousnessPoint = lossOfConsciousness == 'yes' ? -1 : 0
//   seizureActivityPoint     = seizureActivity     == 'yes' ? -1 : 0
//   facialWeaknessPoint      = facialWeakness       == 'yes' ?  1 : 0
//   armWeaknessPoint         = armWeakness          == 'yes' ?  1 : 0
//   legWeaknessPoint         = legWeakness          == 'yes' ?  1 : 0
//   speechDisturbancePoint   = speechDisturbance    == 'yes' ?  1 : 0
//   visualFieldDefectPoint   = visualFieldDefect    == 'yes' ?  1 : 0
//   rosierScore = sum (-2..+5)
//   band        = rosierScore > 0 ? 'stroke-likely' : 'stroke-unlikely'
//
// The `> 0` threshold is strict: a total of exactly 0 is `stroke-unlikely`. An
// unanswered criterion has no point (null). While one is unanswered, or the
// blood glucose is not recorded, "stroke unlikely" is withheld (rosierScore
// null, band ''); a total that stays above 0 whatever the missing answers are is
// given as provisional (complete false).
// The score
// is only clinically valid once hypoglycaemia has been excluded / corrected —
// a low `bloodGlucose` raises a flag regardless of the total.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').Band} Band
 * @typedef {import('./types.js').FiredCriterion} FiredCriterion
 */

/**
 * Evaluate the seven ROSIER criterion rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredCriterion[]}
 */
function evaluateCriteria(data) {
  /** @type {FiredCriterion[]} */
  const fired = [];
  for (const rule of rosierRules) {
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
      console.warn(`ROSIER rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full ROSIER grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ lossOfConsciousnessPoint: 0|-1, seizureActivityPoint: 0|-1,
 *             facialWeaknessPoint: 0|1, armWeaknessPoint: 0|1,
 *             legWeaknessPoint: 0|1, speechDisturbancePoint: 0|1,
 *             visualFieldDefectPoint: 0|1, rosierScore: number,
 *             band: Band, firedCriteria: FiredCriterion[] }}
 */
function calculateRosierGrade(data) {
  const firedCriteria = evaluateCriteria(data);
  // An unanswered criterion has no point: it is not a "no".
  const pointFor = (criterion, answer) => {
    if (answer === '') return null;
    const hit = firedCriteria.find((f) => f.criterion === criterion);
    return hit ? hit.points : 0;
  };

  const lossOfConsciousnessPoint = pointFor('loss-of-consciousness', data.mimics.lossOfConsciousness);
  const seizureActivityPoint = pointFor('seizure-activity', data.mimics.seizureActivity);
  const facialWeaknessPoint = pointFor('facial-weakness', data.signs.facialWeakness);
  const armWeaknessPoint = pointFor('arm-weakness', data.signs.armWeakness);
  const legWeaknessPoint = pointFor('leg-weakness', data.signs.legWeakness);
  const speechDisturbancePoint = pointFor('speech-disturbance', data.signs.speechDisturbance);
  const visualFieldDefectPoint = pointFor('visual-field-defect', data.signs.visualFieldDefect);

  const mimicPoints = [lossOfConsciousnessPoint, seizureActivityPoint];
  const signPoints = [
    facialWeaknessPoint,
    armWeaknessPoint,
    legWeaknessPoint,
    speechDisturbancePoint,
    visualFieldDefectPoint
  ];
  // The method needs the blood glucose as well as the seven criteria.
  const complete =
    data.precondition.bloodGlucose !== null &&
    [...mimicPoints, ...signPoints].every((p) => p !== null);

  // Lowest total still possible: an unanswered mimic could yet subtract 1, and an
  // unanswered sign could yet add nothing.
  const sum = (points, unanswered) =>
    points.reduce((total, p) => total + (p ?? unanswered), 0);
  const lowestScore = sum(mimicPoints, -1) + sum(signPoints, 0);

  // "Stroke unlikely" is given only for a full assessment. A total that no
  // missing answer can bring down to 0 stands, as provisional.
  const withheld = !complete && lowestScore <= 0;
  const rosierScore = withheld ? null : lowestScore;
  const band = withheld ? '' : lowestScore > 0 ? 'stroke-likely' : 'stroke-unlikely';

  // Record the derived band decision as a `band` audit row, mirroring the
  // grade_rule table's `band` criterion.
  if (!withheld) {
    firedCriteria.push({
      id: 'R-BAND-01',
      criterion: 'band',
      points: 0,
      category: 'band',
      description:
        lowestScore > 0
          ? 'ROSIER > 0 — positive screen; stroke likely, activate the acute stroke pathway'
          : 'ROSIER <= 0 — stroke unlikely but not excluded'
    });
  }

  return {
    lossOfConsciousnessPoint,
    seizureActivityPoint,
    facialWeaknessPoint,
    armWeaknessPoint,
    legWeaknessPoint,
    speechDisturbancePoint,
    visualFieldDefectPoint,
    rosierScore,
    band,
    complete,
    firedCriteria
  };
}

export { evaluateCriteria, calculateRosierGrade };

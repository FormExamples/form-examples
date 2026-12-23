import { bloodUreaPoints, cardiacFailurePoint, gbsRules, haemoglobinPoints, hepaticDiseasePoint, melaenaPoint, pulsePoint, riskBandFor, syncopePoint, systolicBloodPressurePoints } from './rules.js';

// Glasgow-Blatchford grader. Pure functions: take an `AssessmentData` object,
// score the eight weighted admission parameters (via the helpers in
// `rules.js`), sum their point contributions into a total of 0-23, and derive
// the risk band with its recommended management.
//
// Grading algorithm (spec §4):
//   bloodUreaPoints             = < 6.5 ? 0 : 6.5-7.9 ? 2 : 8.0-9.9 ? 3 : 10.0-24.9 ? 4 : 6
//   haemoglobinPoints           = sex-specific bands (men: 0/1/3/6; women: 0/1/6)
//   systolicBloodPressurePoints = >= 110 ? 0 : 100-109 ? 1 : 90-99 ? 2 : 3
//   pulsePoint                  = pulse >= 100 ? 1 : 0
//   melaenaPoint                = melaena  == yes ? 1 : 0
//   syncopePoint                = syncope  == yes ? 2 : 0
//   hepaticDiseasePoint         = hepatic  == yes ? 2 : 0
//   cardiacFailurePoint         = cardiac  == yes ? 2 : 0
//   gbsScore  = sum of the eight contributions (0..23)
//   riskBand  = gbsScore == 0 ? 'very-low' : gbsScore <= 5 ? 'low-moderate' : 'high'
//
// The very-low band leads to discharge, so it needs every answer: until then the
// band and total are withheld ('' and null). A band that is already higher is
// shown as provisional, because more answers can only raise the score. `complete` is true only once all eight
// parameters are answered and the patient's sex is known.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').RiskBand} RiskBand
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * True when every scored parameter has an input and the patient's sex is known
 * (an unknown / unset sex is treated as incomplete because it changes the
 * haemoglobin banding).
 * @param {AssessmentData} d
 * @returns {boolean}
 */
function isComplete(d) {
  const num = (v) => v !== null && v !== undefined;
  const enm = (v) => v !== '' && v !== null && v !== undefined;
  return (
    num(d.labs.bloodUrea) &&
    num(d.labs.haemoglobin) &&
    num(d.haemodynamics.systolicBloodPressure) &&
    num(d.haemodynamics.pulse) &&
    enm(d.clinicalMarkers.melaenaPresent) &&
    enm(d.clinicalMarkers.syncope) &&
    enm(d.clinicalMarkers.hepaticDisease) &&
    enm(d.clinicalMarkers.cardiacFailure) &&
    d.identification.sex !== '' &&
    d.identification.sex !== 'unknown'
  );
}

/**
 * Evaluate the declarative rule table and collect the rows that fired.
 * @param {AssessmentData} data
 * @returns {FiredRule[]}
 */
function evaluateRules(data) {
  /** @type {FiredRule[]} */
  const fired = [];
  for (const rule of gbsRules) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          parameter: rule.parameter,
          points: rule.points,
          category: rule.category,
          description: rule.description
        });
      }
    } catch (e) {
      console.warn(`GBS rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full Glasgow-Blatchford grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ bloodUreaPoints: 0|2|3|4|6, haemoglobinPoints: 0|1|3|6,
 *             systolicBloodPressurePoints: 0|1|2|3, pulsePoint: 0|1,
 *             melaenaPoint: 0|1, syncopePoint: 0|2, hepaticDiseasePoint: 0|2,
 *             cardiacFailurePoint: 0|2, gbsScore: number | null, minimumScore: number,
 *             riskBand: RiskBand, recommendedManagement: string,
 *             complete: boolean, provisional: boolean,
 *             firedRules: FiredRule[] }}
 */
function calculateGbsGrade(data) {
  const urea = bloodUreaPoints(data);
  const hb = haemoglobinPoints(data);
  const sbp = systolicBloodPressurePoints(data);
  const pulse = pulsePoint(data);
  const melaena = melaenaPoint(data);
  const syncope = syncopePoint(data);
  const hepatic = hepaticDiseasePoint(data);
  const cardiac = cardiacFailurePoint(data);

  // Every unanswered parameter counts 0, the fewest points it can score, and an
  // unknown sex uses the women's table, so this is the least severe result possible.
  const minimumScore =
    urea + hb + sbp + pulse + melaena + syncope + hepatic + cardiac;
  const complete = isComplete(data);
  const band = riskBandFor(minimumScore);
  const withheld = !complete && band.riskBand === 'very-low';
  const provisional = !complete && !withheld;
  const gbsScore = complete ? minimumScore : null;
  const firedRules = evaluateRules(data);

  // Record the derived band decision as a `band` audit row, mirroring the
  // grade_rule table's `band` parameter.
  if (!withheld) {
    firedRules.push({
      id: `R-BAND-${band.riskBand.toUpperCase()}-01`,
      parameter: 'band',
      points: null,
      category: 'band-band',
      description: `GBS total ${complete ? '' : 'at least '}${minimumScore} → ${band.riskBand} risk`
    });
  }

  return {
    bloodUreaPoints: urea,
    haemoglobinPoints: hb,
    systolicBloodPressurePoints: sbp,
    pulsePoint: pulse,
    melaenaPoint: melaena,
    syncopePoint: syncope,
    hepaticDiseasePoint: hepatic,
    cardiacFailurePoint: cardiac,
    gbsScore,
    minimumScore,
    riskBand: withheld ? '' : band.riskBand,
    recommendedManagement: withheld
      ? ''
      : band.recommendedManagement +
        (provisional && band.riskBand !== 'high' ? ' Provisional: the unanswered items may raise the score.' : ''),
    complete,
    provisional,
    firedRules
  };
}

export { isComplete, evaluateRules, calculateGbsGrade };

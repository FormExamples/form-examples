import { scoreAvpu, scoreHeartRate, scoreRespiratoryRate, scoreSystolicBloodPressure, scoreTemperature } from './rules.js';

// MEWS grader. Pure functions: take an `ObservationData` object, score each of
// the five parameters via the Subbe (2001) band tables in `rules.js`, sum the
// aggregate (0-14), derive the risk band, and detect the single-parameter=3
// trigger with the recommended monitoring frequency and escalation response.
//
// Grading algorithm (spec §4):
//   1. Score each parameter to 0-3 (temperature caps at 2).
//   2. mewsScore = sum of the five parameter subscores.
//   3. riskBand = mewsScore >= 5 ? 'high' : mewsScore >= 2 ? 'medium' : 'low'.
//   4. singleParameterTrigger = true when any single subscore == 3.
//   5. While a parameter is unrecorded, the sum is only the lowest total still
//      possible. A low band is then withheld (riskBand '', mewsScore null); a
//      higher band already reached is given as provisional (complete false).
//      `flags.js` names the missing observations.
//
// Both riskBand == 'high' and singleParameterTrigger indicate urgent medical
// review / critical-care outreach.

/**
 * @typedef {import('./types.js').ObservationData} ObservationData
 * @typedef {import('./types.js').RiskBand} RiskBand
 * @typedef {import('./types.js').Subscores} Subscores
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/** The five scored physiological parameters. */
const SUBSCORE_KEYS = [
  'systolicBloodPressure', 'heartRate', 'respiratoryRate', 'temperature', 'avpu'
];

/**
 * Compute the five subscores for the supplied observation data.
 * @param {ObservationData} data
 * @returns {Subscores}
 */
function computeSubscores(data) {
  return {
    systolicBloodPressure: scoreSystolicBloodPressure(data.bloodPressure.systolicBloodPressure),
    heartRate: scoreHeartRate(data.heartRate.heartRate),
    respiratoryRate: scoreRespiratoryRate(data.respiratory.respiratoryRate),
    temperature: scoreTemperature(data.temperature.temperature),
    avpu: scoreAvpu(data.consciousness.avpu)
  };
}

/**
 * Derive the risk band from the aggregate.
 * @param {number} mewsScore
 * @returns {RiskBand}
 */
function aggregateBand(mewsScore) {
  if (mewsScore >= 5) return 'high';
  if (mewsScore >= 2) return 'medium';
  return 'low';
}

/**
 * Monitoring frequency + recommendation for the final band.
 * @param {RiskBand} band
 * @returns {{ monitoringFrequency: string, recommendation: string }}
 */
function response(band) {
  switch (band) {
    case '':
      return {
        monitoringFrequency: 'Incomplete',
        recommendation:
          'Record the missing observations and re-score. Do not use the partial ' +
          'score to continue routine observations.'
      };
    case 'high':
      return {
        monitoringFrequency: 'Continuous monitoring',
        recommendation:
          'Urgent medical review; consider critical-care outreach and continuous ' +
          'monitoring of vital signs.'
      };
    case 'medium':
      return {
        monitoringFrequency: 'Increased observation frequency',
        recommendation:
          'Increase observation frequency; inform the nurse in charge; consider ' +
          'medical review.'
      };
    case 'low':
    default:
      return {
        monitoringFrequency: 'Routine ward frequency',
        recommendation: 'Routine observations at the standard ward frequency.'
      };
  }
}

/**
 * Collect an audit row per parameter that contributed points, plus the
 * aggregate and (when present) single-parameter-trigger rows. Mirrors the
 * grade_rule table.
 * @param {Subscores} s
 * @param {number | null} mewsScore
 * @param {boolean} singleParameterTrigger
 * @param {RiskBand} band
 * @param {boolean} complete
 * @returns {FiredRule[]}
 */
function collectFiredRules(s, mewsScore, singleParameterTrigger, band, complete) {
  /** @type {FiredRule[]} */
  const fired = [];
  const rows = [
    ['R-SBP', 'systolic-blood-pressure', s.systolicBloodPressure, 'blood-pressure'],
    ['R-HR', 'heart-rate', s.heartRate, 'heart-rate'],
    ['R-RR', 'respiratory-rate', s.respiratoryRate, 'respiratory-rate'],
    ['R-TEMP', 'temperature', s.temperature, 'temperature'],
    ['R-AVPU', 'avpu', s.avpu, 'consciousness']
  ];
  for (const [idBase, instrument, points, category] of rows) {
    if (points === null || points === 0) continue;
    fired.push({
      id: `${idBase}-${points}-01`,
      instrument,
      band: points === 3 ? 'high' : points === 2 ? 'medium' : 'low',
      points,
      category,
      description: `${instrument} scored ${points}`
    });
  }
  if (singleParameterTrigger) {
    fired.push({
      id: 'R-SINGLE-PARAMETER-3-01',
      instrument: 'single-parameter',
      band: 'high',
      points: 3,
      category: 'single-parameter-trigger',
      description: 'A single parameter scored the maximum 3 — urgent medical review regardless of the aggregate.'
    });
  }
  if (mewsScore !== null) {
    fired.push({
      id: 'R-AGGREGATE-01',
      instrument: 'aggregate',
      band,
      points: mewsScore,
      category: 'aggregate',
      description: `Aggregate MEWS ${complete ? '' : 'at least '}${mewsScore} of 14 — ${band} risk band.`
    });
  }
  return fired;
}

/**
 * Compute the full MEWS grade for the supplied observation data.
 * @param {ObservationData} data
 * @returns {{ subscores: Subscores, mewsScore: number | null, riskBand: RiskBand,
 *             singleParameterTrigger: boolean, monitoringFrequency: string,
 *             recommendation: string, complete: boolean, firedRules: FiredRule[] }}
 */
function gradeMews(data) {
  const subscores = computeSubscores(data);
  const complete = SUBSCORE_KEYS.every((k) => subscores[k] !== null);

  // Sum of the recorded subscores. Every subscore is 0 or more, so while an
  // observation is missing this is the lowest total still possible.
  const lowestTotal = SUBSCORE_KEYS.reduce((sum, k) => sum + (subscores[k] ?? 0), 0);
  // Reduced consciousness or a low blood pressure is never reported as low risk,
  // whatever the total.
  const aggregate = aggregateBand(lowestTotal);
  const lowestBand =
    aggregate === 'low' && ((subscores.avpu ?? 0) > 0 || (subscores.systolicBloodPressure ?? 0) > 0)
      ? 'medium'
      : aggregate;
  const singleParameterTrigger = SUBSCORE_KEYS.some((k) => subscores[k] === 3);

  // An unrecorded observation is not a normal one: the low band is given only
  // for a full set. A band the recorded observations already reach is kept.
  const withheld = !complete && lowestBand === 'low';
  const riskBand = withheld ? '' : lowestBand;
  const mewsScore = withheld ? null : lowestTotal;

  const { monitoringFrequency, recommendation } = response(riskBand);
  const firedRules = collectFiredRules(
    subscores, mewsScore, singleParameterTrigger, riskBand, complete
  );

  return {
    subscores,
    mewsScore,
    riskBand,
    singleParameterTrigger,
    monitoringFrequency,
    recommendation,
    complete,
    firedRules
  };
}

export { computeSubscores, aggregateBand, gradeMews };

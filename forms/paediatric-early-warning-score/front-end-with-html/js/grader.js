import { scoreCapillaryRefill, scoreConsciousness, scoreHeartRate, scoreOxygenSaturation, scoreRespiratoryEffort, scoreRespiratoryRate, scoreSupplementalOxygen } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

// PEWS grader. Pure functions: take an `AssessmentData` object, score each
// parameter via the band tables in `rules.js` (the two rate parameters against
// the selected age band), sum the aggregate, take the maximum single-parameter
// sub-score, and derive the escalation band with the recommended monitoring
// frequency and escalation response.
//
// Grading algorithm (spec §4):
//   1. Resolve the age-band normal ranges and score respiratoryRate + heartRate
//      0-3 against them; score the remaining five parameters 0-3 from their
//      enum / numeric value.
//   2. aggregateScore   = sum of the seven parameter sub-scores.
//      maxParameterScore = max of the recorded sub-scores.
//   3. escalationBand from the aggregate: >=6 high, 4-5 medium, 2-3 low, else
//      routine.
//   4. Override triggers do NOT change the aggregate but raise the effective
//      escalation: maxParameterScore == 3 -> at least medium (urgent review);
//      nurse/parent concern -> at least medium, whatever the score.
//   5. While an observation, age band or concern answer is missing, the sum is only the
//      lowest total still possible. A routine band is then withheld
//      (escalationBand '', aggregateScore null); a higher band already reached is
//      given as provisional (complete false).
//      `flags.js` raises a data-completeness flag separately.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').EscalationBand} EscalationBand
 * @typedef {import('./types.js').Subscores} Subscores
 * @typedef {import('./types.js').FiredRule} FiredRule
 * @typedef {import('./types.js').FiredTrigger} FiredTrigger
 */

// Severity ranking so we can take the worst of two bands.
const BAND_SEVERITY = { 'routine': 0, 'low': 1, 'medium': 2, 'high': 3 };

// The seven scored parameters, in report order.
const PARAMETER_KEYS = [
  'respiratoryRate', 'respiratoryEffort', 'oxygenSaturation',
  'supplementalOxygen', 'heartRate', 'capillaryRefill', 'consciousness'
];

/**
 * Compute the seven subscores for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {Subscores}
 */
function computeSubscores(data) {
  const ageBand = data.identification.ageBand;
  return {
    respiratoryRate: scoreRespiratoryRate(data.respiratory.respiratoryRate, ageBand),
    respiratoryEffort: scoreRespiratoryEffort(data.respiratory.respiratoryEffort),
    oxygenSaturation: scoreOxygenSaturation(data.respiratory.oxygenSaturation),
    supplementalOxygen: scoreSupplementalOxygen(data.respiratory.supplementalOxygen),
    heartRate: scoreHeartRate(data.cardiovascular.heartRate, ageBand),
    capillaryRefill: scoreCapillaryRefill(data.cardiovascular.capillaryRefill),
    consciousness: scoreConsciousness(data.behaviour.consciousness)
  };
}

/**
 * Map the aggregate total to its escalation band (ignoring override triggers).
 * @param {number} aggregate
 * @returns {EscalationBand}
 */
function aggregateBand(aggregate) {
  if (aggregate >= 6) return 'high';
  if (aggregate >= 4) return 'medium';
  if (aggregate >= 2) return 'low';
  return 'routine';
}

/** Return the worse (higher-severity) of two bands. */
function worstBand(a, b) {
  return BAND_SEVERITY[a] >= BAND_SEVERITY[b] ? a : b;
}

/**
 * Monitoring frequency + recommendation for the final escalation band.
 * @param {EscalationBand} band
 * @returns {{ monitoringFrequency: string, recommendation: string }}
 */
function response(band) {
  switch (band) {
    case '':
      return {
        monitoringFrequency: 'Incomplete',
        recommendation:
          'Complete the observations, age band and concern answers, then re-score. Do ' +
          'not use the partial score to continue routine observations.'
      };
    case 'high':
      return {
        monitoringFrequency: 'Continuous monitoring',
        recommendation:
          'Immediate review by a senior doctor / registrar; consider ' +
          'critical-care outreach; continuous monitoring of vital signs.'
      };
    case 'medium':
      return {
        monitoringFrequency: 'Continuous monitoring',
        recommendation:
          'Urgent review by the nurse in charge and a doctor within 30 ' +
          'minutes; continuous monitoring; consider outreach.'
      };
    case 'low':
      return {
        monitoringFrequency: 'Minimum hourly',
        recommendation:
          'Increase observation frequency (e.g. hourly); inform the nurse in ' +
          'charge; clinical review within 1 hour.'
      };
    case 'routine':
    default:
      return {
        monitoringFrequency: 'Routine (e.g. 4-hourly)',
        recommendation:
          'Continue routine observations at the scheduled frequency ' +
          '(e.g. 4-hourly).'
      };
  }
}

/**
 * Collect an audit row per parameter that contributed points, plus the
 * aggregate, single-parameter, and concern rows. Mirrors the grade_rule table.
 * @param {Subscores} s
 * @param {AssessmentData} data
 * @param {number | null} aggregate
 * @param {number} maxParameter
 * @param {EscalationBand} band
 * @param {boolean} complete
 * @returns {FiredRule[]}
 */
function collectFiredRules(s, data, aggregate, maxParameter, band, complete) {
  /** @type {FiredRule[]} */
  const fired = [];
  const rows = [
    ['R-RESP-RATE', 'respiratory-rate', s.respiratoryRate, 'respiratory-rate'],
    ['R-RESP-EFFORT', 'respiratory-effort', s.respiratoryEffort, 'respiratory-effort'],
    ['R-SPO2', 'oxygen-saturation', s.oxygenSaturation, 'hypoxia'],
    ['R-OXYGEN', 'supplemental-oxygen', s.supplementalOxygen, 'supplemental-oxygen'],
    ['R-HEART-RATE', 'heart-rate', s.heartRate, 'heart-rate'],
    ['R-CAP-REFILL', 'capillary-refill', s.capillaryRefill, 'prolonged-refill'],
    ['R-CONSCIOUSNESS', 'consciousness', s.consciousness, 'reduced-consciousness']
  ];
  for (const [idBase, instrument, points, category] of rows) {
    if (points === null || points === 0) continue;
    fired.push({
      id: `${idBase}-${points}-01`,
      instrument,
      band: points === 3 ? 'medium' : '',
      points,
      category,
      description: `${instrument} scored ${points}`
    });
  }
  if (maxParameter === 3) {
    fired.push({
      id: 'R-SINGLE-PARAMETER-3-01',
      instrument: 'single-parameter',
      band: 'medium',
      points: 3,
      category: 'single-parameter',
      description: 'A single parameter scored 3 — escalate to at least medium regardless of the aggregate total.'
    });
  }
  if (data.concern.nurseConcern === 'yes') {
    fired.push({
      id: 'R-NURSE-CONCERN-01',
      instrument: 'concern',
      band: 'medium',
      points: null,
      category: 'nurse-concern',
      description: 'Documented nurse / staff concern — escalate to at least medium regardless of the aggregate total.'
    });
  }
  if (data.concern.parentConcern === 'yes') {
    fired.push({
      id: 'R-PARENT-CONCERN-01',
      instrument: 'concern',
      band: 'medium',
      points: null,
      category: 'parent-concern',
      description: 'Documented parent / carer concern — escalate to at least medium regardless of the aggregate total.'
    });
  }
  if (aggregate !== null) {
    fired.push({
      id: 'R-AGGREGATE-01',
      instrument: 'aggregate',
      band,
      points: aggregate,
      category: 'aggregate',
      description: `Aggregate PEWS total ${complete ? '' : 'at least '}${aggregate} — ${band} escalation band.`
    });
  }
  return fired;
}

/**
 * Collect the override triggers that fired (independent of the aggregate).
 * @param {AssessmentData} data
 * @param {number} maxParameter
 * @returns {FiredTrigger[]}
 */
function collectFiredTriggers(data, maxParameter) {
  /** @type {FiredTrigger[]} */
  const triggers = [];
  if (maxParameter === 3) {
    triggers.push({
      id: 'T-SINGLE-PARAMETER-3',
      category: 'single-parameter',
      description: 'Single parameter scored 3 — urgent review (at least medium escalation) regardless of the total.'
    });
  }
  if (data.concern.nurseConcern === 'yes') {
    triggers.push({
      id: 'T-NURSE-CONCERN',
      category: 'nurse-concern',
      description: 'Documented nurse / staff concern — urgent review (at least medium escalation) regardless of the total.'
    });
  }
  if (data.concern.parentConcern === 'yes') {
    triggers.push({
      id: 'T-PARENT-CONCERN',
      category: 'parent-concern',
      description: 'Documented parent / carer concern — urgent review (at least medium escalation) regardless of the total.'
    });
  }
  return triggers;
}

/**
 * Compute the full PEWS grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {import('./types.js').GradingResult}
 */
function gradePews(data) {
  const subscores = computeSubscores(data);

  // Sum of the recorded subscores. Every subscore is 0 or more, so while one is
  // missing this is the lowest total still possible.
  const lowestTotal = PARAMETER_KEYS.reduce(
    (sum, k) => sum + (subscores[k] || 0),
    0
  );

  // Maximum single-parameter sub-score (nulls treated as 0).
  const maxParameterScore = PARAMETER_KEYS.reduce(
    (max, k) => Math.max(max, subscores[k] || 0),
    0
  );

  const singleParameterTrigger = maxParameterScore === 3;

  // A single parameter scoring 3, or a documented concern, raises the effective
  // escalation to at least medium. The aggregate itself does not change.
  const concernTrigger = data.concern.nurseConcern === 'yes' || data.concern.parentConcern === 'yes';
  const triggerBand = singleParameterTrigger || concernTrigger ? 'medium' : 'routine';
  const lowestBand = worstBand(aggregateBand(lowestTotal), triggerBand);

  // Both concern answers can affect escalation independently of the total.
  const complete =
    data.identification.ageBand !== '' &&
    ['yes', 'no'].includes(data.concern.nurseConcern) &&
    ['yes', 'no'].includes(data.concern.parentConcern) &&
    PARAMETER_KEYS.every((k) => subscores[k] !== null);

  // An unrecorded observation is not a normal one: the routine band is given only
  // for a full set. A band the recorded observations already reach is kept.
  const withheld = !complete && lowestBand === 'routine';
  const escalationBand = withheld ? '' : lowestBand;
  const aggregateScore = withheld ? null : lowestTotal;

  const { monitoringFrequency, recommendation } = response(escalationBand);

  const firedRules = collectFiredRules(
    subscores, data, aggregateScore, maxParameterScore, escalationBand, complete
  );
  const firedTriggers = collectFiredTriggers(data, maxParameterScore);
  const flaggedIssues = detectFlaggedIssues(data, {
    subscores, aggregateScore, maxParameterScore, complete
  });

  return {
    subscores,
    aggregateScore,
    maxParameterScore,
    singleParameterTrigger,
    escalationBand,
    monitoringFrequency,
    recommendation,
    complete,
    firedRules,
    firedTriggers,
    flaggedIssues,
    timestamp: ''
  };
}

export { computeSubscores, aggregateBand, worstBand, gradePews, PARAMETER_KEYS };

import { auditcRules } from './rules.js';

// AUDIT-C grader. Pure functions: take an `AssessmentData` object, evaluate the
// three consumption-item rules in `auditcRules`, award each item its 0-4 point
// value, sum the total (0-12), and derive the risk band and positive-screen
// indicator against the >= 5 UK cut-off.
//
// Grading algorithm (spec §4):
//   each item point = its 0-4 answer, or null when unanswered
//                     (Q2 and Q3 score 0 when Q1 is "Never" and they are blank)
//   minimumScore = sum of the answered points
//   auditcScore  = minimumScore when every item is answered, else null
//   riskBand     = band of minimumScore (>= 11 possible-dependence, >= 8 higher,
//                  >= 5 increasing, else lower), but '' instead of 'lower' while
//                  an item is unanswered
//   provisional  = an unanswered item could still raise riskBand
//   positiveScreen = minimumScore >= 5; null while that is undecided
//
// `flags.js` names the unanswered items separately.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').RiskBand} RiskBand
 * @typedef {import('./types.js').FiredItem} FiredItem
 */

/**
 * Evaluate the three consumption-item rules and collect one fired record per
 * answered item, carrying the awarded 0-4 point value.
 * @param {AssessmentData} data
 * @returns {FiredItem[]}
 */
function evaluateItems(data) {
  /** @type {FiredItem[]} */
  const fired = [];
  for (const rule of auditcRules) {
    try {
      const points = rule.points(data);
      if (points === null) continue;
      fired.push({
        id: rule.id,
        item: rule.item,
        points: points,
        category: rule.category,
        description: rule.description
      });
    } catch (e) {
      console.warn(`AUDIT-C rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Derive the risk band from a total AUDIT-C score (0-12).
 * @param {number} auditcScore
 * @returns {RiskBand}
 */
function bandForScore(auditcScore) {
  if (auditcScore >= 11) return 'possible-dependence';
  if (auditcScore >= 8) return 'higher';
  if (auditcScore >= 5) return 'increasing';
  return 'lower';
}

/**
 * Compute the full AUDIT-C grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ frequencyOfDrinkingPoint: number | null,
 *             typicalQuantityPoint: number | null,
 *             heavyEpisodeFrequencyPoint: number | null,
 *             auditcScore: number | null, minimumScore: number,
 *             riskBand: RiskBand | '', provisional: boolean,
 *             positiveScreen: boolean | null, firedItems: FiredItem[] }}
 */
function calculateAuditcGrade(data) {
  const firedItems = evaluateItems(data);
  const pointFor = (item) => {
    const hit = firedItems.find((f) => f.item === item);
    return hit ? hit.points : null;
  };

  const frequencyOfDrinkingPoint = pointFor('frequency-of-drinking');
  const typicalQuantityPoint = pointFor('typical-quantity');
  const heavyEpisodeFrequencyPoint = pointFor('heavy-episode-frequency');

  // The lowest and highest totals still possible, given the unanswered items.
  const minimumScore = firedItems.reduce((sum, f) => sum + f.points, 0);
  const unanswered = auditcRules.length - firedItems.length;
  const maximumScore = minimumScore + 4 * unanswered;

  const auditcScore = unanswered === 0 ? minimumScore : null;

  // An incomplete screen never reports the reassuring band, and never hides a
  // raised one: it reports the least severe band still possible.
  const lowestBand = bandForScore(minimumScore);
  /** @type {RiskBand | ''} */
  const riskBand = unanswered > 0 && lowestBand === 'lower' ? '' : lowestBand;
  const provisional = riskBand !== '' && bandForScore(maximumScore) !== riskBand;
  const positiveScreen = minimumScore >= 5 ? true : unanswered > 0 ? null : false;

  // Record the derived risk-band decision as a `total` audit row, mirroring the
  // grade_rule table's `total` parameter.
  const atLeast = unanswered > 0 ? 'at least ' : '';
  firedItems.push({
    id: 'R-TOTAL-BAND-01',
    item: 'total',
    points: 0,
    category: 'total-band',
    description:
      positiveScreen === null
        ? `AUDIT-C incomplete — ${unanswered} of 3 items unanswered; risk band withheld`
        : positiveScreen
          ? `AUDIT-C ${atLeast}${minimumScore} of 12 (>= 5) — positive screen (${provisional ? 'at least ' : ''}${riskBand})`
          : `AUDIT-C ${minimumScore} of 12 — below the positive-screen cut of 5 (lower risk)`
  });

  return {
    frequencyOfDrinkingPoint,
    typicalQuantityPoint,
    heavyEpisodeFrequencyPoint,
    auditcScore,
    minimumScore,
    riskBand,
    provisional,
    positiveScreen,
    firedItems
  };
}

export { evaluateItems, bandForScore, calculateAuditcGrade };

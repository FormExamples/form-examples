import { fouratRules } from './rules.js';

// 4AT grader. Pure functions: take an `AssessmentData` object, evaluate the
// scoring rules in `fouratRules`, group fired rules by item to award each item
// its points, sum the total (0-12), and derive the interpretation band.
//
// Grading algorithm (spec §4):
//   item1Score = alertness === 'abnormal'                       ? 4 : 0
//   item2Score = amt4 oneMistake -> 1, twoOrMoreOrUntestable -> 2, else 0
//   item3Score = attention startsButUnderSevenOrRefuses -> 1,
//                          untestable -> 2, else 0
//   item4Score = acuteChange === 'yes'                          ? 4 : 0
//   totalScore = item1 + item2 + item3 + item4  (0..12)
//   band = totalScore >= 4 ? 'possibleDelirium'
//        : totalScore >= 1 ? 'possibleCognitiveImpairment'
//        : 'unlikely'
//
// While an item is unanswered the total is null, `minimumScore` holds the points
// so far, and the band is '' unless those points already reach a higher band.
// `flags.js` names the unanswered items.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').InterpretationBand} InterpretationBand
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/**
 * Evaluate the scoring rules and collect the ones that fired.
 * @param {AssessmentData} data
 * @returns {FiredRule[]}
 */
function evaluateRules(data) {
  /** @type {FiredRule[]} */
  const fired = [];
  for (const rule of fouratRules) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          item: rule.item,
          points: rule.points,
          category: rule.category,
          description: rule.description
        });
      }
    } catch (e) {
      console.warn(`4AT rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Compute the full 4AT grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ item1Score: 0|4|null, item2Score: 0|1|2|null, item3Score: 0|1|2|null,
 *             item4Score: 0|4|null, totalScore: (number|null), minimumScore: number,
 *             interpretationBand: (InterpretationBand|''), provisional: boolean,
 *             firedRules: FiredRule[] }}
 */
function calculateFourATGrade(data) {
  const firedRules = evaluateRules(data);
  const pointsFor = (item) =>
    firedRules
      .filter((f) => f.item === item)
      .reduce((sum, f) => sum + f.points, 0);

  // null means unanswered: a blank is never read as 0 points.
  const itemScore = (value, item) => (value === '' ? null : pointsFor(item));

  const item1Score = itemScore(data.item1.alertness, 'alertness'); // 0 or 4
  const item2Score = itemScore(data.item2.amt4, 'amt4'); // 0, 1, or 2
  const item3Score = itemScore(data.item3.attentionMonths, 'attention'); // 0, 1, or 2
  const item4Score = itemScore(data.item4.acuteChange, 'acute-change'); // 0 or 4

  const scores = [item1Score, item2Score, item3Score, item4Score];
  const itemMaximum = [4, 2, 2, 4];
  const minimumScore = scores.reduce((sum, p) => sum + (p ?? 0), 0);
  const maximumScore = scores.reduce((sum, p, i) => sum + (p ?? itemMaximum[i]), 0);
  const complete = !scores.includes(null);
  const totalScore = complete ? minimumScore : null;

  // "Unlikely" needs every item answered; a higher band shows as soon as it is reached.
  /** @type {InterpretationBand | ''} */
  const interpretationBand =
    minimumScore >= 4
      ? 'possibleDelirium'
      : minimumScore >= 1
        ? 'possibleCognitiveImpairment'
        : complete
          ? 'unlikely'
          : '';
  const provisional = interpretationBand === 'possibleCognitiveImpairment' && maximumScore >= 4;

  // Record the derived interpretation as a `band` audit row, mirroring the
  // grade_rule table's `band` item.
  firedRules.push({
    id: 'R-BAND-01',
    item: 'band',
    points: 0,
    category: 'interpretation-band',
    description:
      minimumScore >= 4
        ? 'Total 4 or more — possible delirium; prompt full clinical assessment'
        : provisional
          ? 'Total at least ${minimumScore} — possible cognitive impairment; delirium possible until every item is answered'
          : minimumScore >= 1
            ? 'Total 1-3 — possible cognitive impairment; further cognitive testing'
            : complete
              ? 'Total 0 — delirium or severe cognitive impairment unlikely'
              : 'Interpretation withheld — not every item is answered'
  });

  return {
    item1Score,
    item2Score,
    item3Score,
    item4Score,
    totalScore,
    minimumScore,
    interpretationBand,
    provisional,
    firedRules
  };
}

export { evaluateRules, calculateFourATGrade };

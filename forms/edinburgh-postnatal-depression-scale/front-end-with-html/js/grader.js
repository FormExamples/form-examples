import { epdsItems, scoreForOption } from './rules.js';

// EPDS grader. Pure functions: take an `AssessmentData` object, convert each
// item's raw selected option into its 0-3 symptom score (applying reverse
// scoring for items 3, 5, 6, 7, 8, 9 and 10 via `rules.js`), sum the ten
// scores into a 0-30 total, and derive the interpretation band and the
// item-10 self-harm safety flag.
//
// Grading algorithm (spec §4):
//   itemScores[i] = scoreForOption(direction_i, rawOption_i)   // each 0..3 or null
//   minimumScore  = sum of the answered items                  // 0..30
//   totalScore    = minimumScore when all ten are answered, else null
//   band          = minimumScore >= 13 ? 'likely'
//                 : minimumScore >= 10 ? 'possible'
//                 : all ten answered   ? 'lower' : ''          // '' = withheld
//   item10Score   = scoreForOption('reverse', item10)          // 0..3 or null
//   selfHarmFlag  = item10Score > 0, null when unanswered      // INDEPENDENT of total
//
// `selfHarmFlag` is evaluated regardless of the total and always drives the
// urgent flagged issue.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').Band} Band
 * @typedef {import('./types.js').FiredItem} FiredItem
 */

/**
 * Compute the ten reverse-corrected item scores. Unanswered items map to null.
 * @param {AssessmentData} data
 * @returns {(number | null)[]}  ten entries, each 0..3 or null
 */
function computeItemScores(data) {
  return epdsItems.map((item) =>
    scoreForOption(item.direction, data.items[item.field])
  );
}

/**
 * Compute the full EPDS grade for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ itemScores: (number|null)[], totalScore: (number|null), minimumScore: number,
 *             band: (Band|''), provisional: boolean, item10Score: (number|null),
 *             selfHarmFlag: (boolean|null), anxietySubscale: (number|null),
 *             firedItems: FiredItem[] }}
 */
function calculateEpdsGrade(data) {
  // null means unanswered: a blank is never read as 0 points.
  const itemScores = computeItemScores(data);
  const unanswered = itemScores.filter((s) => s === null).length;
  const minimumScore = itemScores.reduce((sum, s) => sum + (s ?? 0), 0);
  const maximumScore = minimumScore + 3 * unanswered;
  const totalScore = unanswered === 0 ? minimumScore : null;

  // "Lower" needs every item answered; a higher band shows as soon as it is reached.
  /** @type {Band | ''} */
  const band =
    minimumScore >= 13 ? 'likely' : minimumScore >= 10 ? 'possible' : unanswered === 0 ? 'lower' : '';
  const provisional = band === 'possible' && maximumScore >= 13;

  const item10Score = itemScores[9];
  // null while item 10 is unanswered: "No" would be a false reassurance.
  const selfHarmFlag = item10Score === null ? null : item10Score > 0;

  // Anxiety subscale (EPDS-3A): items 3, 4 and 5 (spec §5).
  const anxietyItems = itemScores.slice(2, 5);
  const anxietyMinimum = anxietyItems.reduce((sum, s) => sum + (s ?? 0), 0);
  const anxietySubscale = anxietyItems.includes(null) ? null : anxietyMinimum;
  const atLeast = unanswered > 0 ? 'at least ' : '';

  /** @type {FiredItem[]} */
  const firedItems = [];

  // One audit row per item that contributed points.
  epdsItems.forEach((item, i) => {
    const score = itemScores[i];
    if (score !== null && score > 0) {
      firedItems.push({
        id: `R-ITEM-${item.number}-SCORE`,
        parameter: 'item',
        points: score,
        category: 'item-score',
        description:
          `Item ${item.number} (${item.statement}) scored ${score} of 3` +
          (item.direction === 'reverse' ? ' (reverse-scored)' : '')
      });
    }
  });

  // Total audit row.
  firedItems.push({
    id: 'R-TOTAL-SCORE',
    parameter: 'total',
    points: minimumScore,
    category: 'total-score',
    description: `Summed EPDS total ${atLeast}${minimumScore} of 30`
  });

  // Band audit row.
  firedItems.push({
    id: 'R-BAND',
    parameter: 'band',
    points: 0,
    category: 'band-threshold',
    description:
      band === 'likely'
        ? 'Total >= 13 — likely depression band'
        : band === 'possible'
          ? 'Total >= 10 and < 13 — possible depression band'
          : band === 'lower'
            ? 'Total < 10 — lower-likelihood band'
            : `Band withheld — ${unanswered} item(s) unanswered`
  });

  // Self-harm audit row (only when item 10 is positive).
  if (item10Score !== null && item10Score > 0) {
    firedItems.push({
      id: 'R-ITEM-10-SELF-HARM',
      parameter: 'self-harm',
      points: item10Score,
      category: 'safety',
      description:
        `Item 10 (thoughts of self-harm) scored ${item10Score} of 3 — ` +
        'mandatory self-harm flag regardless of the total score'
    });
  }

  // Anxiety-subscale audit row (only when elevated).
  if (anxietyMinimum >= 4) {
    firedItems.push({
      id: 'R-ANXIETY-SUBSCALE',
      parameter: 'anxiety-subscale',
      points: anxietyMinimum,
      category: 'anxiety-subscale',
      description:
        `Anxiety subscale (items 3, 4, 5) scored ${anxietySubscale === null ? 'at least ' : ''}${anxietyMinimum} of 9 ` +
        '(EPDS-3A >= 4)'
    });
  }

  return {
    itemScores,
    totalScore,
    minimumScore,
    band,
    provisional,
    item10Score,
    selfHarmFlag,
    anxietySubscale,
    firedItems
  };
}

export { computeItemScores, calculateEpdsGrade };

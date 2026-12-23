import { mmseDomains } from './mmse-rules.js';
import { mmseCategory } from './types.js';

// MMSE grader. Pure functions: take an `AssessmentData` object and return the
// MMSE total (0-30), its category and the items scored correct.
//
// A total is given only when all 30 items are answered. An unanswered item can
// only raise the total, so before that "Normal cognition" is withheld, and an
// impairment category is shown as soon as the highest total still possible is
// inside it.

/**
 * The 30 item scores, in the order of `mmseDomains`. The two naming items are
 * recorded in `languageScores` (step 7), the other language items in
 * `repetitionCommands` (step 8).
 * @param {import('./types.js').AssessmentData} data
 * @returns {(0 | 1 | null)[]}
 */
function mmseItemScores(data) {
  const o = data.orientationScores;
  const reg = data.registrationScores;
  const att = data.attentionScores;
  const rec = data.recallScores;
  const naming = data.languageScores;
  const lang = data.repetitionCommands;
  return [
    ...[o.year, o.season, o.date, o.day, o.month],
    ...[o.country, o.county, o.town, o.hospital, o.floor],
    ...[reg.object1, reg.object2, reg.object3],
    ...[att.serial1, att.serial2, att.serial3, att.serial4, att.serial5],
    ...[rec.object1, rec.object2, rec.object3],
    ...[naming.naming1, naming.naming2, lang.repetition],
    ...[lang.command1, lang.command2, lang.command3, lang.reading, lang.writing],
    data.visuospatialScores.copying
  ];
}

/**
 * Count the correct items, and the most that could still be correct.
 * @param {(0 | 1 | null)[]} scores
 */
function tally(scores) {
  const correct = scores.filter((s) => s === 1).length;
  const answered = scores.filter((s) => s === 0 || s === 1).length;
  return { correct, answered, highest: correct + scores.length - answered };
}

/**
 * Scores by domain. `scored` is `null` while an item of the domain is
 * unanswered; `highest` is the most the domain could still score.
 * @param {import('./types.js').AssessmentData} data
 * @returns {import('./types.js').MMSEDomainScore[]}
 */
function domainBreakdown(data) {
  const items = mmseItemScores(data);
  const domain = (name, from, to) => {
    const { correct, answered, highest } = tally(items.slice(from, to));
    return { domain: name, scored: answered === to - from ? correct : null, highest, max: to - from };
  };
  return [
    domain('Orientation (Time)', 0, 5),
    domain('Orientation (Place)', 5, 10),
    domain('Registration', 10, 13),
    domain('Attention & Calculation', 13, 18),
    domain('Recall', 18, 21),
    domain('Language', 21, 29),
    domain('Visuospatial', 29, 30)
  ];
}

/**
 * Grade the MMSE.
 * @param {import('./types.js').AssessmentData} data
 * @returns {import('./types.js').MMSEScore & { firedRules: import('./types.js').FiredRule[] }}
 */
function calculateMMSE(data) {
  const items = mmseItemScores(data);
  const { correct, answered, highest } = tally(items);
  const complete = answered === items.length;
  const mildestCategory = mmseCategory(highest);
  const mmseCategoryLabel = complete || highest < 24 ? mildestCategory : '';
  const firedRules = mmseDomains
    .filter((_, i) => items[i] === 1)
    .map((def) => ({ id: def.id, domain: def.domain, description: def.item, score: 1 }));
  return {
    mmseScore: complete ? correct : null,
    highestTotal: highest,
    answeredCount: answered,
    mmseCategoryLabel,
    provisional: !complete && mmseCategoryLabel !== '',
    firedRules
  };
}

export { calculateMMSE, domainBreakdown, mmseItemScores };

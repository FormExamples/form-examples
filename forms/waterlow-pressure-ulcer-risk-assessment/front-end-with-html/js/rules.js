// Declarative Waterlow scoring rules.
//
// The Waterlow score is a summed weighted score. Each category adds the points of
// its chosen options; in four categories several options can apply. Malnutrition
// screening adds its own score. This file holds the per-category point maps and the category
// metadata used by `grader.js` to build the contributing-categories breakdown.
// The point maps mirror spec §4 and the
// `waterlow_pressure_ulcer_risk_assessment_grade_rule` SQL table.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 *
 * @typedef {Object} CategoryDef
 * @property {string} key         - camelCase category key + points field stem
 * @property {string} section     - state section holding the input field
 * @property {string} field       - camelCase field name within the section
 * @property {string} map         - point-map key in POINT_MAPS
 * @property {string} pointsField - name of the derived points field on the grade
 * @property {string} label       - human-readable category label
 * @property {boolean} core       - true for the five core categories (build, skin,
 *                                  sex, age, continence, mobility); false for the
 *                                  four special-risk groups
 * @property {boolean} [special]  - true for the four special-risk groups
 */

// Per-category option -> points maps (spec §4). An unlisted or '' value scores 0.
const POINT_MAPS = {
  buildWeightForHeight: {
    average: 0, 'above-average': 1, obese: 2, 'below-average': 3
  },
  skinType: {
    healthy: 0, 'tissue-paper': 1, dry: 1, oedematous: 1, 'clammy-pyrexial': 1,
    discoloured: 2, broken: 3
  },
  sex: { male: 1, female: 2 },
  ageBand: { '14-49': 1, '50-64': 2, '65-74': 3, '75-80': 4, '81-plus': 5 },
  continence: {
    'complete-catheterised': 0, 'incontinent-urine': 1,
    'incontinent-faeces': 2, 'doubly-incontinent': 3
  },
  mobility: {
    'fully-mobile': 0, restless: 1, apathetic: 2, restricted: 3,
    bedbound: 4, chairbound: 5
  },
  tissueMalnutrition: {
    none: 0, smoking: 1, anaemia: 2, 'peripheral-vascular-disease': 5,
    'single-organ-failure': 5, 'multiple-organ-failure': 8, 'terminal-cachexia': 8
  },
  neurologicalDeficit: { none: 0, mild: 4, moderate: 5, severe: 6 },
  majorSurgeryTrauma: {
    none: 0, 'orthopaedic-spinal': 5, 'on-table-over-2h': 5, 'on-table-over-6h': 8
  },
  medication: { none: 0, 'high-dose-steroids-cytotoxics-anti-inflammatory': 4 },
  // Malnutrition screening tool, sections A to C of the card. "Unsure" in A scores 2;
  // "yes" in A scores by the amount in B.
  recentWeightLoss: { no: 0, yes: 0, unsure: 2 },
  weightLossAmount: {
    '0-5-to-5-kg': 1, '5-to-10-kg': 2, '10-to-15-kg': 3, 'over-15-kg': 4, unsure: 2
  },
  eatingPoorly: { no: 0, yes: 1 }
};

/**
 * Points contributed by a category for a selected value. Returns 0 for an
 * unanswered ('') or unrecognised value.
 * @param {string} map  - key in POINT_MAPS
 * @param {string} value
 * @returns {number}
 */
function pointsFor(map, value) {
  const table = POINT_MAPS[map];
  if (!table) return 0;
  return Object.prototype.hasOwnProperty.call(table, value) ? table[value] : 0;
}

/**
 * Categories where several options can apply to one patient. The published card says
 * "more than 1 score/category can be used".
 */
const MULTIPLE_CHOICE_FIELDS = ['skinType', 'mobility', 'tissueMalnutrition', 'majorSurgeryTrauma'];

// An option that is part of a larger one in the same category does not score twice.
const INCLUDED_IN = {
  'on-table-over-2h': 'on-table-over-6h',
  'single-organ-failure': 'multiple-organ-failure'
};

/** The chosen options of a category as a list. A single choice may be a plain string. */
function chosenOptions(value) {
  const list = Array.isArray(value) ? value : [value];
  return list.filter((v) => typeof v === 'string' && v !== '');
}

/** The chosen options that score, without any that a larger one includes. */
function scoredOptions(map, value) {
  const chosen = chosenOptions(value);
  return chosen.filter((v) => pointsFor(map, v) > 0 && !chosen.includes(INCLUDED_IN[v]));
}

/**
 * Tick or untick one option of a multiple-choice category. A 0-point option such as
 * "None" cannot be true alongside a scored one, so ticking either clears the other.
 */
function toggleOption(map, current, value, checked) {
  const others = chosenOptions(current).filter((v) => v !== value);
  if (!checked) return others;
  if (pointsFor(map, value) === 0) return [value];
  return [...others.filter((v) => pointsFor(map, v) > 0), value];
}

// Ordered category definitions. Sex and age live in the identification section
// but are scored core categories; the four special-risk groups follow.
/** @type {CategoryDef[]} */
const CATEGORY_DEFS = [
  { key: 'build', section: 'core', field: 'buildWeightForHeight', map: 'buildWeightForHeight', pointsField: 'buildPoints', label: 'Build / weight for height', core: true },
  { key: 'skin', section: 'core', field: 'skinType', map: 'skinType', pointsField: 'skinPoints', label: 'Skin type / visual risk', core: true },
  { key: 'sex', section: 'identification', field: 'sex', map: 'sex', pointsField: 'sexPoints', label: 'Sex', core: true },
  { key: 'age', section: 'identification', field: 'ageBand', map: 'ageBand', pointsField: 'agePoints', label: 'Age band', core: true },
  { key: 'continence', section: 'core', field: 'continence', map: 'continence', pointsField: 'continencePoints', label: 'Continence', core: true },
  { key: 'mobility', section: 'core', field: 'mobility', map: 'mobility', pointsField: 'mobilityPoints', label: 'Mobility', core: true },
  { key: 'tissueMalnutrition', section: 'special', field: 'tissueMalnutrition', map: 'tissueMalnutrition', pointsField: 'tissueMalnutritionPoints', label: 'Tissue malnutrition', core: false, special: true },
  { key: 'neurologicalDeficit', section: 'special', field: 'neurologicalDeficit', map: 'neurologicalDeficit', pointsField: 'neurologicalDeficitPoints', label: 'Neurological deficit', core: false, special: true },
  { key: 'majorSurgeryTrauma', section: 'special', field: 'majorSurgeryTrauma', map: 'majorSurgeryTrauma', pointsField: 'majorSurgeryTraumaPoints', label: 'Major surgery or trauma', core: false, special: true },
  { key: 'medication', section: 'special', field: 'medication', map: 'medication', pointsField: 'medicationPoints', label: 'Medication', core: false, special: true }
];

export { POINT_MAPS, pointsFor, MULTIPLE_CHOICE_FIELDS, chosenOptions, scoredOptions, toggleOption, CATEGORY_DEFS };

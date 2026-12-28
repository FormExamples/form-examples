import { INADEQUATE_SAMPLE, classificationRules } from './rules.js';
import { DEFAULT_THRESHOLD } from './types.js';

// Bowel-cancer-screening FIT grader. Pure functions: take an `AssessmentData`
// object and apply the priority-ordered classification, returning the result
// class, the recommended management action, the symptomatic-pathway indicator,
// a completeness status, and the audit trail of fired rules.
//
// See spec §4 for the order of rules and missing inputs.
/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').ResultClass} ResultClass
 * @typedef {import('./types.js').ManagementAction} ManagementAction
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/** True when a numeric value is present (not null/undefined/NaN). */
function hasNumber(n) {
  return typeof n === 'number' && Number.isFinite(n);
}

function missingFitInputs(data) {
  const { kitReturned, sampleAdequacy } = data.kit;
  const hb = data.result.faecalHaemoglobinUgG;
  const missing = [];
  if (kitReturned !== 'yes' && kitReturned !== 'no') missing.push('kit return');
  if (kitReturned !== 'no' && !INADEQUATE_SAMPLE.includes(sampleAdequacy)) {
    if (sampleAdequacy !== 'adequate') missing.push('sample adequacy');
    if (!hasNumber(hb) || hb < 0) missing.push('faecal haemoglobin');
  }
  if (!['yes', 'no'].includes(data.symptoms.redFlagSymptoms)) missing.push('red-flag symptoms');
  return missing;
}

/**
 * Compute the FIT classification for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ resultClass: ResultClass, managementAction: ManagementAction,
 *             symptomaticPathway: boolean, status: 'complete'|'incomplete'|'',
 *             firedRules: FiredRule[] }}
 */
function gradeFit(data) {
  const kitReturned = data.kit.kitReturned;
  const sampleAdequacy = data.kit.sampleAdequacy;
  const faecalHb = data.result.faecalHaemoglobinUgG;
  const threshold = hasNumber(data.result.thresholdApplied)
    ? data.result.thresholdApplied
    : DEFAULT_THRESHOLD;
  const redFlagSymptoms = data.symptoms.redFlagSymptoms;

  /** @type {FiredRule[]} */
  const firedRules = [];

  /** @type {ResultClass} */
  let resultClass = '';
  /** @type {ManagementAction} */
  let managementAction = '';
  /** @type {'complete'|'incomplete'|''} */
  const status = missingFitInputs(data).length ? 'incomplete' : 'complete';

  const push = (key) => {
    const r = classificationRules[key];
    if (r) {
      firedRules.push({
        id: r.id,
        instrument: r.instrument,
        band: r.band,
        category: r.category,
        description: r.description
      });
    }
  };

  // ─── Priority-ordered classification (first match wins) ─────────
  if (kitReturned === 'no') {
    resultClass = '';
    managementAction = 'repeat-kit';
    push('non-return');
  } else if (INADEQUATE_SAMPLE.indexOf(sampleAdequacy) !== -1) {
    resultClass = 'spoilt';
    managementAction = 'repeat-kit';
    push('spoilt');
  } else if (hasNumber(faecalHb) && faecalHb >= 0 && faecalHb >= threshold) {
    resultClass = 'positive';
    managementAction = 'refer-colonoscopy';
    push('positive');
  } else if (status === 'complete') {
    resultClass = 'negative';
    managementAction = redFlagSymptoms === 'no' ? 'routine-recall' : '';
    push('negative');
  } else {
    resultClass = '';
    managementAction = kitReturned === 'yes' && sampleAdequacy === 'adequate' &&
      (!hasNumber(faecalHb) || faecalHb < 0) ? 'repeat-kit' : '';
  }
  if (status === 'incomplete') push('incomplete');

  const symptomaticPathway = redFlagSymptoms === 'yes';
  if (symptomaticPathway) push('symptomatic');

  return {
    resultClass,
    managementAction,
    symptomaticPathway,
    status,
    firedRules
  };
}

export { hasNumber, gradeFit, missingFitInputs };

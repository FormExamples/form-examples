import { classificationRules, reviewReasons } from './rules.js';

// Cervical-screening grader. Pure functions: take a `ScreeningData` object,
// apply the gated first-match classification cascade in `classificationRules`,
// and return the result class, the recommended management action, a
// completeness status, and the audit trail of the winning rule.
//
// Follow the review, eligibility, adequacy and result gates in spec §4.
//
// This is a result-classification outcome, not a numeric score.

/**
 * @typedef {import('./types.js').ScreeningData} ScreeningData
 * @typedef {import('./types.js').ResultClass} ResultClass
 * @typedef {import('./types.js').ManagementAction} ManagementAction
 * @typedef {import('./types.js').Status} Status
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

function computeStatus(d, resultClass) {
  if (resultClass === 'pending' || resultClass === 'hpv-positive-cytology-pending') return 'incomplete';
  return reviewReasons(d).length ? 'incomplete' : 'complete';
}

/**
 * Compute the full classification for the supplied screening data.
 * @param {ScreeningData} data
 * @returns {{ resultClass: ResultClass, managementAction: ManagementAction,
 *             status: Status, firedRules: FiredRule[] }}
 */
function calculateGrade(data) {
  /** @type {import('./rules.js').ClassificationRule} */
  // The final pending rule always matches.
  const winner = classificationRules.find((rule) => rule.evaluate(data));

  const resultClass = winner.resultClass;
  const managementAction = winner.managementAction;
  const status = computeStatus(data, resultClass);

  /** @type {FiredRule[]} */
  const firedRules = [
    {
      id: winner.id,
      category: winner.category,
      resultClass: winner.resultClass,
      managementAction: winner.managementAction,
      description: winner.description
    }
  ];

  return { resultClass, managementAction, status, firedRules };
}

export { calculateGrade, computeStatus };

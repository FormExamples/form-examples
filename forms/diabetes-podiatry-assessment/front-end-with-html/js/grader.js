import { reviewRules, deriveContext, missingFootItems, RISK_SEVERITY } from './rules.js';

// Diabetes-podiatry-assessment grader. Pure functions: take an
// `AssessmentData` object, classify each foot, derive the overall risk
// category, apply the gated first-match review-pathway cascade in
// `reviewRules`, and return the per-foot and overall risk, the review
// pathway, referral, review interval, a completeness status, and the audit
// trail of the winning rule.
//
// Classification algorithm (spec §4): per-foot risk-factor count then
// worst-foot with overrides.
//   perFootRisk(foot) — active ulcer / suspected Charcot -> active-urgent;
//     previous ulcer / amputation -> at least high; otherwise the
//     NICE NG19 table; '' while the examination is unfinished and no
//     raised risk is found.
//   overallRisk — the worse of the two feet, raised to at least high by
//     renal replacement therapy.
//   reviewPathway — urgent-mdt-referral (active-urgent), high-risk-review
//     (high; 1 month with an ulcer/amputation history, else 2 months),
//     moderate-risk-review (moderate; 6 months), annual-review (low; 12
//     months).
//
// This is a result-classification outcome, not a numeric score.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').Risk} Risk
 * @typedef {import('./types.js').ReviewPathway} ReviewPathway
 * @typedef {import('./types.js').Referral} Referral
 * @typedef {import('./types.js').Status} Status
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/** True when every finding of one foot that the risk table uses is recorded. */
function footComplete(foot) {
  return missingFootItems(foot).length === 0;
}

/**
 * Completeness status: complete when both feet are fully examined and renal
 * replacement therapy is answered.
 * @param {AssessmentData} d
 * @returns {Status}
 */
function computeStatus(d) {
  return footComplete(d.rightFoot) &&
    footComplete(d.leftFoot) &&
    d.riskFactors.onRenalReplacementTherapy !== ''
    ? 'complete'
    : 'incomplete';
}

/**
 * Overall risk: the worse of the two feet, raised to at least 'high' by
 * renal replacement therapy.
 * @param {import('./rules.js').OverallContext} ctx
 * @returns {Risk}
 */
function computeOverallRisk(ctx) {
  if (ctx.onRenalReplacementTherapy && RISK_SEVERITY[ctx.worstFootRisk] < RISK_SEVERITY['high']) {
    return 'high';
  }
  return ctx.worstFootRisk;
}

/**
 * Compute the full classification for the supplied assessment data.
 * @param {AssessmentData} data
 * @returns {{ rightFootRisk: Risk,
 *             leftFootRisk: Risk,
 *             overallRisk: Risk,
 *             provisional: boolean,
 *             reviewPathway: ReviewPathway,
 *             reviewIntervalMonths: 1 | 2 | 6 | 12 | null,
 *             referral: Referral,
 *             status: Status,
 *             firedRules: FiredRule[] }}
 */
function calculateGrade(data) {
  const ctx = deriveContext(data);
  const status = computeStatus(data);
  const worstRisk = computeOverallRisk(ctx);
  // Renal replacement therapy alone means high risk, so low also needs its answer.
  const overallRisk = worstRisk === 'low' && status === 'incomplete' ? '' : worstRisk;

  if (overallRisk === '') {
    return {
      rightFootRisk: ctx.rightFootRisk,
      leftFootRisk: ctx.leftFootRisk,
      overallRisk,
      provisional: false,
      reviewPathway: '',
      reviewIntervalMonths: null,
      referral: '',
      status,
      firedRules: []
    };
  }

  /** @type {import('./rules.js').ReviewRule} */
  let winner = reviewRules[reviewRules.length - 1];
  for (const rule of reviewRules) {
    try {
      if (rule.evaluate(ctx)) {
        winner = rule;
        break;
      }
    } catch (e) {
      console.warn(`Diabetes-podiatry-assessment rule ${rule.id} evaluation failed:`, e);
    }
  }

  /** @type {FiredRule[]} */
  const firedRules = [
    {
      id: winner.id,
      stage: winner.stage,
      category: winner.category,
      description: winner.description
    }
  ];

  return {
    rightFootRisk: ctx.rightFootRisk,
    leftFootRisk: ctx.leftFootRisk,
    overallRisk,
    // Active-urgent is the top category, so nothing unanswered can raise it.
    provisional: status === 'incomplete' && overallRisk !== 'active-urgent',
    reviewPathway: winner.reviewPathway,
    reviewIntervalMonths: winner.intervalMonths,
    referral: winner.referral,
    status,
    firedRules
  };
}

export { calculateGrade, computeStatus, footComplete, computeOverallRisk };

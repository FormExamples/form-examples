// Declarative diabetes-eye-screening classification rules.
//
// Unlike an additive score, diabetes eye screening is a *classification*
// pathway. The engine first derives a worst-eye summary across both eyes — the
// worst retinopathy (R) grade by severity R0 < R1 < R2 < R3S < R3A, the worst
// maculopathy (M) grade, and whether either eye is ungradable (U) — then routes
// to exactly one recall / referral outcome via a gated, first-match cascade
// ordered by clinical urgency (most urgent wins). The rules below are evaluated
// top-to-bottom by the grader (`grader.js`); the first whose `evaluate` returns
// true wins. Rows here mirror the `diabetes_eye_screening_grade_rule` SQL table
// (rule_id, stage, category, description) plus the outcome fields the grader
// records on the `diabetes_eye_screening_grade` row.

/**
 * @typedef {import('./types.js').ScreeningData} ScreeningData
 * @typedef {import('./types.js').Outcome} Outcome
 * @typedef {import('./types.js').Referral} Referral
 *
 * @typedef {Object} WorstEyeContext
 * @property {'R0' | 'R1' | 'R2' | 'R3S' | 'R3A' | ''} worstRetinopathy
 * @property {'M0' | 'M1' | ''} worstMaculopathy
 * @property {boolean | ''} anyUngradable
 * @property {boolean} gradingComplete
 * @property {boolean} lowRiskEligible
 *
 * @typedef {Object} ClassificationRule
 * @property {string} id
 * @property {string} stage
 * @property {string} category
 * @property {Outcome} outcome
 * @property {Referral} referral
 * @property {6 | 12 | 24 | null} intervalMonths
 * @property {string} description
 * @property {(ctx: WorstEyeContext) => boolean} evaluate
 */

// Retinopathy severity ranking: R0 < R1 < R2 < R3S < R3A. A stable treated
// proliferative eye (R3S) ranks below an active proliferative eye (R3A) because
// the active disease is the more urgent finding.
const RETINOPATHY_SEVERITY = {
  '': -1,
  'R0': 0,
  'R1': 1,
  'R2': 2,
  'R3S': 3,
  'R3A': 4
};

/**
 * A recorded U marker is required even when both grades are present.
 */
function eyeComplete(eye) {
  if (eye.ungradable === 'yes') return true;
  return (
    eye.ungradable === 'no' &&
    typeof eye.retinopathy === 'string' &&
    RETINOPATHY_SEVERITY[eye.retinopathy] >= 0 &&
    (eye.maculopathy === 'M0' || eye.maculopathy === 'M1')
  );
}

/** Whether both eyes are graded or marked ungradable. */
function gradingComplete(d) {
  return eyeComplete(d.rightEye) && eyeComplete(d.leftEye);
}

/**
 * Worst retinopathy grade across both eyes by severity, ignoring unset ('')
 * grades and eyes marked ungradable (an ungradable eye does not contribute a
 * retinopathy grade). '' when no eye has a grade.
 * @param {ScreeningData} d
 * @returns {'R0' | 'R1' | 'R2' | 'R3S' | 'R3A' | ''}
 */
function worstRetinopathy(d) {
  const grades = [];
  if (d.rightEye.ungradable !== 'yes' && typeof d.rightEye.retinopathy === 'string') {
    grades.push(d.rightEye.retinopathy);
  }
  if (d.leftEye.ungradable !== 'yes' && typeof d.leftEye.retinopathy === 'string') {
    grades.push(d.leftEye.retinopathy);
  }
  let worst = '';
  for (const g of grades) {
    if (RETINOPATHY_SEVERITY[g] > RETINOPATHY_SEVERITY[worst]) worst = g;
  }
  // R0 is reassuring, so it needs every eye graded or marked ungradable.
  return worst === 'R0' && !gradingComplete(d) ? '' : worst;
}

/**
 * Worst maculopathy grade across both eyes: M1 if either eye is M1, else M0 once
 * every eye is graded or marked ungradable; '' until then.
 * @param {ScreeningData} d
 * @returns {'M0' | 'M1' | ''}
 */
function worstMaculopathy(d) {
  if (d.rightEye.maculopathy === 'M1' || d.leftEye.maculopathy === 'M1') return 'M1';
  const graded = d.rightEye.maculopathy === 'M0' || d.leftEye.maculopathy === 'M0';
  return graded && gradingComplete(d) ? 'M0' : '';
}

/**
 * Whether either eye is marked ungradable (U = yes).
 * @param {ScreeningData} d
 * @returns {boolean | ''}
 */
function anyUngradable(d) {
  if (d.rightEye.ungradable === 'yes' || d.leftEye.ungradable === 'yes') return true;
  if (d.rightEye.ungradable === 'no' && d.leftEye.ungradable === 'no') return false;
  return '';
}

/**
 * Low-risk 24-month recall eligibility: both eyes R0, worst maculopathy M0, and
 * the previous screen was also R0/M0.
 * @param {ScreeningData} d
 * @returns {boolean}
 */
function lowRiskEligible(d) {
  return (
    anyUngradable(d) === false &&
    d.rightEye.retinopathy === 'R0' &&
    d.leftEye.retinopathy === 'R0' &&
    worstMaculopathy(d) === 'M0' &&
    d.identification.previousScreenResult === 'r0m0'
  );
}

/**
 * Derive the worst-eye summary context the classification cascade evaluates.
 * @param {ScreeningData} d
 * @returns {WorstEyeContext}
 */
function deriveContext(d) {
  return {
    worstRetinopathy: worstRetinopathy(d),
    worstMaculopathy: worstMaculopathy(d),
    anyUngradable: anyUngradable(d),
    lowRiskEligible: lowRiskEligible(d),
    gradingComplete: gradingComplete(d)
  };
}

/** @type {ClassificationRule[]} */
const classificationRules = [
  // ─── 1. ACTIVE PROLIFERATIVE — URGENT ──────────────────────────
  {
    id: 'R-RECALL-R3A-01',
    stage: 'recall',
    category: 'urgent-proliferative',
    outcome: 'refer-hes-urgent',
    referral: 'hes-urgent',
    intervalMonths: null,
    description:
      'Worst-eye retinopathy R3A (active proliferative) — urgent / fast-track referral to ophthalmology.',
    evaluate: (ctx) => ctx.worstRetinopathy === 'R3A'
  },

  // ─── 2. REFERABLE — MACULOPATHY OR STABLE PROLIFERATIVE ─────────
  {
    id: 'R-RECALL-M1-R3S-01',
    stage: 'recall',
    category: 'referable',
    outcome: 'refer-hes',
    referral: 'hes-routine',
    intervalMonths: null,
    description:
      'Worst-eye maculopathy M1, or retinopathy R3S (stable proliferative) — routine referral to hospital eye service.',
    evaluate: (ctx) =>
      ctx.worstMaculopathy === 'M1' || ctx.worstRetinopathy === 'R3S'
  },

  // ─── 3. UNGRADABLE — SLIT-LAMP ─────────────────────────────────
  {
    id: 'R-RECALL-UNGRADABLE-01',
    stage: 'ungradable',
    category: 'ungradable',
    outcome: 'refer-slit-lamp',
    referral: 'slit-lamp',
    intervalMonths: null,
    description:
      'An eye is ungradable and no referable disease routes to HES — re-screen or refer for slit-lamp biomicroscopy.',
    evaluate: (ctx) => ctx.anyUngradable === true
  },

  // ─── 4. PRE-PROLIFERATIVE — 6-MONTH SURVEILLANCE ───────────────
  {
    id: 'R-RECALL-R2-01',
    stage: 'recall',
    category: 'surveillance',
    outcome: 'surveillance-6-month',
    referral: 'none',
    intervalMonths: 6,
    description:
      'Worst-eye retinopathy R2 (pre-proliferative), no maculopathy / proliferative / ungradable — 6-monthly digital surveillance.',
    evaluate: (ctx) => ctx.worstRetinopathy === 'R2'
  },

  // ─── 5. BACKGROUND — 12-MONTH ROUTINE ──────────────────────────
  {
    id: 'R-RECALL-R1-01',
    stage: 'recall',
    category: 'routine',
    outcome: 'routine-12-month',
    referral: 'none',
    intervalMonths: 12,
    description:
      'Worst-eye retinopathy R1 (background) — routine 12-monthly digital screening.',
    evaluate: (ctx) => ctx.gradingComplete && ctx.worstRetinopathy === 'R1'
  },

  // ─── 6. NO RETINOPATHY, LOW-RISK — 24-MONTH ROUTINE ────────────
  {
    id: 'R-RECALL-R0-LOWRISK-01',
    stage: 'recall',
    category: 'routine',
    outcome: 'routine-24-month',
    referral: 'none',
    intervalMonths: 24,
    description:
      'Both eyes R0/M0 and the previous screen was also R0/M0 — routine 24-monthly (extended, low-risk) screening.',
    evaluate: (ctx) => ctx.gradingComplete && ctx.lowRiskEligible
  },

  // ─── 7. NO RETINOPATHY, NOT LOW-RISK — 12-MONTH ROUTINE ─────────
  {
    id: 'R-RECALL-R0-01',
    stage: 'recall',
    category: 'routine',
    outcome: 'routine-12-month',
    referral: 'none',
    intervalMonths: 12,
    description:
      'Worst-eye retinopathy R0 but not eligible for extended low-risk recall — routine 12-monthly digital screening.',
    evaluate: (ctx) => ctx.gradingComplete
  }
];

export { eyeComplete, gradingComplete, classificationRules, deriveContext, worstRetinopathy, worstMaculopathy, anyUngradable, lowRiskEligible, RETINOPATHY_SEVERITY };

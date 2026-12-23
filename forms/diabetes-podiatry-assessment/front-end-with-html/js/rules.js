// Declarative diabetes-podiatry-assessment classification rules, aligned with
// NICE NG19 (Diabetic foot problems: prevention and management).
//
// The engine first classifies each foot with the NICE NG19 recommendation 1.3.6
// risk table (neuropathy, limb ischaemia, deformity, callus / skin breakdown),
// then an active ulcer or suspected Charcot on that foot forces active-urgent,
// and a previous ulcer or amputation on that foot forces at least high. The worse of the two
// feet, further raised to at least high by renal replacement therapy,
// becomes the overall risk. The overall risk then routes to exactly one
// review pathway via a gated, first-match cascade ordered by clinical
// urgency (most urgent wins), evaluated by the grader (`grader.js`). Rows
// here mirror the `diabetes_podiatry_assessment_grade_rule` SQL table
// (rule_id, stage, category, description) plus the pathway fields the
// grader records on the `diabetes_podiatry_assessment_grade` row.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FootExam} FootExam
 * @typedef {import('./types.js').Risk} Risk
 * @typedef {import('./types.js').ReviewPathway} ReviewPathway
 * @typedef {import('./types.js').Referral} Referral
 *
 * @typedef {Object} OverallContext
 * @property {Risk} rightFootRisk
 * @property {Risk} leftFootRisk
 * @property {Risk} worstFootRisk
 * @property {boolean} onRenalReplacementTherapy
 * @property {boolean} tighterHighRiskInterval
 *
 * @typedef {Object} ReviewRule
 * @property {string} id
 * @property {string} stage
 * @property {string} category
 * @property {ReviewPathway} reviewPathway
 * @property {Referral} referral
 * @property {1 | 2 | 6 | 12 | null} intervalMonths
 * @property {string} description
 * @property {(ctx: OverallContext) => boolean} evaluate
 */

// Risk severity ranking used to take the worse of the two feet.
const RISK_SEVERITY = {
  '': -1,
  'low': 0,
  'moderate': 1,
  'high': 2,
  'active-urgent': 3
};

/**
 * Risk of one foot before overrides, from NICE NG19 recommendation 1.3.6. Callus
 * alone is low; callus or deformity raises the risk to high only together with
 * neuropathy or peripheral arterial disease. NG19 does not list skin breakdown, so
 * this form treats it like deformity.
 */
function perFootBaseRisk(foot) {
  const neuropathy = foot.neuropathyStatus === 'insensate';
  const arterialDisease = foot.pulsesStatus === 'diminished' || foot.pulsesStatus === 'absent';
  const deformity = foot.deformity === 'yes' || foot.skinBreakdown === 'yes';
  if (neuropathy && arterialDisease) return 'high';
  if ((neuropathy || arterialDisease) && (deformity || foot.callus === 'yes')) return 'high';
  if (neuropathy || arterialDisease || deformity) return 'moderate';
  return 'low';
}

/** The findings of one foot that are not recorded or not tested. */
function missingFootItems(foot) {
  const items = [
    ['neuropathy', foot.neuropathyStatus],
    ['pulses', foot.pulsesStatus],
    ['deformity', foot.deformity],
    ['callus', foot.callus],
    ['skin breakdown', foot.skinBreakdown],
    ['active ulcer', foot.activeUlcer],
    ['previous ulcer', foot.previousUlcer],
    ['previous amputation', foot.previousAmputation],
    ['suspected Charcot', foot.suspectedCharcot]
  ];
  return items.filter(([, value]) => !value || value === 'not-tested').map(([name]) => name);
}

/**
 * One foot's risk category, applying the active-urgent and history
 * overrides on top of the base risk-factor count. An unfinished
 * examination cannot show a low risk, so that is withheld ('').
 * @param {FootExam} foot
 * @returns {Risk}
 */
function perFootRisk(foot) {
  if (foot.activeUlcer === 'yes' || foot.suspectedCharcot === 'yes') {
    return 'active-urgent';
  }
  const base = perFootBaseRisk(foot);
  if (foot.previousUlcer === 'yes' || foot.previousAmputation === 'minor' || foot.previousAmputation === 'major') {
    return RISK_SEVERITY[base] > RISK_SEVERITY['high'] ? base : 'high';
  }
  if (base === 'low' && missingFootItems(foot).length > 0) return '';
  return base;
}

/**
 * Whether a foot carries a previous-ulcer/amputation history — used to pick
 * the tighter (1-month) high-risk review interval over the looser
 * (2-month) combined-risk-factors interval.
 * @param {FootExam} foot
 * @returns {boolean}
 */
function hasHistory(foot) {
  return foot.previousUlcer === 'yes' ||
    foot.previousAmputation === 'minor' ||
    foot.previousAmputation === 'major';
}

/**
 * Derive the overall classification context the review-pathway cascade
 * evaluates.
 * @param {AssessmentData} d
 * @returns {OverallContext}
 */
function deriveContext(d) {
  const rightFootRisk = perFootRisk(d.rightFoot);
  const leftFootRisk = perFootRisk(d.leftFoot);
  const worstFootRisk = RISK_SEVERITY[rightFootRisk] >= RISK_SEVERITY[leftFootRisk]
    ? rightFootRisk
    : leftFootRisk;
  const oneFootWithheld = rightFootRisk === '' || leftFootRisk === '';
  return {
    rightFootRisk,
    leftFootRisk,
    // One foot at low says nothing about the other, unfinished foot.
    worstFootRisk: oneFootWithheld && worstFootRisk === 'low' ? '' : worstFootRisk,
    onRenalReplacementTherapy: d.riskFactors.onRenalReplacementTherapy === 'yes',
    tighterHighRiskInterval: hasHistory(d.rightFoot) || hasHistory(d.leftFoot)
  };
}

/** @type {ReviewRule[]} */
const reviewRules = [
  // ─── 1. ACTIVE ULCER / SUSPECTED CHARCOT — URGENT ──────────────
  {
    id: 'R-OVERALL-ACTIVE-URGENT-01',
    stage: 'urgent-override',
    category: 'active-urgent',
    reviewPathway: 'urgent-mdt-referral',
    referral: 'urgent-mdt',
    intervalMonths: null,
    description:
      'An active ulcer or suspected Charcot foot on at least one foot — urgent referral to the multidisciplinary foot team (same or next working day).',
    evaluate: (ctx) => ctx.worstFootRisk === 'active-urgent'
  },

  // ─── 2. HIGH RISK — patient-wide or per-foot ───────────────────
  {
    id: 'R-OVERALL-HIGH-01',
    stage: 'patient-wide',
    category: 'high-risk',
    reviewPathway: 'high-risk-review',
    referral: 'multidisciplinary-foot-team',
    intervalMonths: 1,
    description:
      'High risk from previous ulceration/amputation history — 1-monthly review by the multidisciplinary foot team.',
    evaluate: (ctx) =>
      (ctx.worstFootRisk === 'high' || ctx.onRenalReplacementTherapy) &&
      ctx.tighterHighRiskInterval
  },
  {
    id: 'R-OVERALL-HIGH-02',
    stage: 'patient-wide',
    category: 'high-risk',
    reviewPathway: 'high-risk-review',
    referral: 'multidisciplinary-foot-team',
    intervalMonths: 2,
    description:
      'High risk from combined risk factors or renal replacement therapy, without an ulcer/amputation history — review every 2 months by the multidisciplinary foot team.',
    evaluate: (ctx) => ctx.worstFootRisk === 'high' || ctx.onRenalReplacementTherapy
  },

  // ─── 3. MODERATE RISK ──────────────────────────
  {
    id: 'R-OVERALL-MODERATE-01',
    stage: 'review',
    category: 'moderate-risk',
    reviewPathway: 'moderate-risk-review',
    referral: 'foot-protection-service',
    intervalMonths: 6,
    description:
      'Moderate risk (neuropathy, peripheral arterial disease, or deformity on the worse foot) — 6-monthly review by the foot protection service.',
    evaluate: (ctx) => ctx.worstFootRisk === 'moderate'
  },

  // ─── 4. LOW RISK — annual review ───────────────────────────────
  {
    id: 'R-OVERALL-LOW-01',
    stage: 'review',
    category: 'low-risk',
    reviewPathway: 'annual-review',
    referral: 'none',
    intervalMonths: 12,
    description:
      'Low risk (no risk factors on either foot except callus alone) — annual review.',
    evaluate: () => true
  }
];

export { reviewRules, deriveContext, perFootRisk, perFootBaseRisk, missingFootItems, hasHistory, RISK_SEVERITY };

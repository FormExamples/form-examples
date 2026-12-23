// Functional Movement Screen (FMS) rule definitions.
//
// The 7 FMS movement patterns. Each pattern is scored 0-3:
//   0 = Pain during movement
//   1 = Unable to perform movement pattern
//   2 = Performs movement with compensation
//   3 = Performs movement without compensation
//
// For bilateral tests, the lower of left/right scores is used.
// Total score range: 0-21.
//
// FMS-01: Deep Squat
// FMS-02: Hurdle Step
// FMS-03: In-Line Lunge
// FMS-04: Shoulder Mobility
// FMS-05: Active Straight Leg Raise
// FMS-06: Trunk Stability Push-Up
// FMS-07: Rotary Stability

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 *
 * @typedef {Object} FMSRuleDefinition
 * @property {string} id
 * @property {number} patternNumber
 * @property {string} pattern
 * @property {string} description
 */

/** @type {FMSRuleDefinition[]} */
const fmsPatterns = [
  {
    id: 'FMS-01',
    patternNumber: 1,
    pattern: 'Deep Squat',
    description: 'Assesses bilateral, symmetrical, functional mobility of the hips, knees, and ankles. The dowel held overhead assesses bilateral, symmetrical mobility of the shoulders and thoracic spine.'
  },
  {
    id: 'FMS-02',
    patternNumber: 2,
    pattern: 'Hurdle Step',
    description: "Assesses bilateral functional mobility and stability of the hips, knees, and ankles. Challenges the body's step and stride mechanics."
  },
  {
    id: 'FMS-03',
    patternNumber: 3,
    pattern: 'In-Line Lunge',
    description: 'Assesses hip and trunk mobility and stability, quadriceps flexibility, and ankle and knee stability. Places the body in a position that challenges trunk and extremity mobility and stability.'
  },
  {
    id: 'FMS-04',
    patternNumber: 4,
    pattern: 'Shoulder Mobility',
    description: 'Assesses bilateral shoulder range of motion, combining internal rotation with adduction and external rotation with abduction. Requires normal scapular mobility and thoracic spine extension.'
  },
  {
    id: 'FMS-05',
    patternNumber: 5,
    pattern: 'Active Straight Leg Raise',
    description: 'Assesses active hamstring and gastroc-soleus flexibility while maintaining a stable pelvis and active extension of the opposite leg.'
  },
  {
    id: 'FMS-06',
    patternNumber: 6,
    pattern: 'Trunk Stability Push-Up',
    description: 'Assesses trunk stability in the sagittal plane while a symmetrical upper-extremity motion is performed. Tests the ability to stabilise the spine in an anterior and posterior plane during closed-chain upper body movement.'
  },
  {
    id: 'FMS-07',
    patternNumber: 7,
    pattern: 'Rotary Stability',
    description: "Assesses multi-plane trunk stability during a combined upper and lower extremity motion. Challenges the body's ability to stabilise during combined movements."
  }
];

/** FMS score response options (0-3). */
const fmsScoreOptions = [
  { value: 0, label: '0 - Pain during movement' },
  { value: 1, label: '1 - Unable to perform pattern' },
  { value: 2, label: '2 - Performs with compensation' },
  { value: 3, label: '3 - Performs without compensation' }
];

/** Compact bilateral-test labels (used in left/right side score columns). */
const fmsScoreOptionsCompact = [
  { value: 0, label: '0 - Pain' },
  { value: 1, label: '1 - Unable' },
  { value: 2, label: '2 - With compensation' },
  { value: 3, label: '3 - Without compensation' }
];

/** The patterns in FMS-01 to FMS-07 order. */
const patternKeys = [
  'deepSquat',
  'hurdleStep',
  'inLineLunge',
  'shoulderMobility',
  'activeStraightLegRaise',
  'trunkStabilityPushUp',
  'rotaryStability'
];

/** The clearing test whose pain sets each of these patterns to 0. */
const clearingPainFor = {
  shoulderMobility: 'shoulderClearingPain',
  trunkStabilityPushUp: 'trunkExtensionClearingPain',
  rotaryStability: 'trunkFlexionClearingPain'
};

/**
 * Score every pattern. `score` is null when nothing is recorded. `highest` is the
 * best score still possible: a lower score is worse, so an unscored pattern could
 * still be 3, and a one-sided pattern can be no better than the side recorded.
 */
function scorePatterns(patterns) {
  return patternKeys.map((key, i) => {
    const definition = fmsPatterns[i];
    const p = patterns[key];
    const clearing = clearingPainFor[key];
    if (p.painDuringMovement) {
      return { definition, score: 0, highest: 0, complete: true, zeroedBy: 'pain' };
    }
    if (clearing && patterns.clearingTests[clearing]) {
      return { definition, score: 0, highest: 0, complete: true, zeroedBy: 'clearing' };
    }
    const sides = [p.leftScore, p.rightScore].filter((s) => s !== null);
    const score = sides.length > 0 ? Math.min(...sides) : p.score;
    const complete = score === 0 || (score !== null && sides.length !== 1);
    return { definition, score, highest: score ?? 3, complete, zeroedBy: '' };
  });
}

export { fmsPatterns, scorePatterns, fmsScoreOptions, fmsScoreOptionsCompact };

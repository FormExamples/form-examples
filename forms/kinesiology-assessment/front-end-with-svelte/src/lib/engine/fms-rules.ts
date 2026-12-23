import type { ClearingTest, FMSPatterns, FMSRuleDefinition } from './types';

/**
 * The 7 FMS (Functional Movement Screen) movement patterns.
 * Each pattern is scored 0-3:
 *   0 = Pain during movement
 *   1 = Unable to perform movement pattern
 *   2 = Performs movement with compensation
 *   3 = Performs movement without compensation
 *
 * For bilateral tests, the lower score is used.
 * Total score range: 0-21
 */
export const fmsPatterns: FMSRuleDefinition[] = [
  {
    id: 'FMS-01',
    patternNumber: 1,
    pattern: 'Deep Squat',
    description:
      'Assesses bilateral, symmetrical, functional mobility of the hips, knees, and ankles. The dowel held overhead assesses bilateral, symmetrical mobility of the shoulders and thoracic spine.'
  },
  {
    id: 'FMS-02',
    patternNumber: 2,
    pattern: 'Hurdle Step',
    description:
      "Assesses bilateral functional mobility and stability of the hips, knees, and ankles. Challenges the body's step and stride mechanics."
  },
  {
    id: 'FMS-03',
    patternNumber: 3,
    pattern: 'In-Line Lunge',
    description:
      'Assesses hip and trunk mobility and stability, quadriceps flexibility, and ankle and knee stability. Places the body in a position that challenges trunk and extremity mobility and stability.'
  },
  {
    id: 'FMS-04',
    patternNumber: 4,
    pattern: 'Shoulder Mobility',
    description:
      'Assesses bilateral shoulder range of motion, combining internal rotation with adduction and external rotation with abduction. Requires normal scapular mobility and thoracic spine extension.'
  },
  {
    id: 'FMS-05',
    patternNumber: 5,
    pattern: 'Active Straight Leg Raise',
    description:
      'Assesses active hamstring and gastroc-soleus flexibility while maintaining a stable pelvis and active extension of the opposite leg.'
  },
  {
    id: 'FMS-06',
    patternNumber: 6,
    pattern: 'Trunk Stability Push-Up',
    description:
      'Assesses trunk stability in the sagittal plane while a symmetrical upper-extremity motion is performed. Tests the ability to stabilise the spine in an anterior and posterior plane during closed-chain upper body movement.'
  },
  {
    id: 'FMS-07',
    patternNumber: 7,
    pattern: 'Rotary Stability',
    description:
      "Assesses multi-plane trunk stability during a combined upper and lower extremity motion. Challenges the body's ability to stabilise during combined movements."
  }
];

/**
 * FMS score response options.
 */
export const fmsScoreOptions = [
  { value: 0, label: '0 - Pain during movement' },
  { value: 1, label: '1 - Unable to perform pattern' },
  { value: 2, label: '2 - Performs with compensation' },
  { value: 3, label: '3 - Performs without compensation' }
];

export interface PatternScore {
  definition: FMSRuleDefinition;
  score: number | null;
  highest: number;
  complete: boolean;
  /** Why the score was forced to 0, if it was. */
  zeroedBy: 'pain' | 'clearing' | '';
}

/** The patterns in FMS-01 to FMS-07 order. */
const patternKeys = [
  'deepSquat',
  'hurdleStep',
  'inLineLunge',
  'shoulderMobility',
  'activeStraightLegRaise',
  'trunkStabilityPushUp',
  'rotaryStability'
] as const;

/** The clearing test whose pain sets each of these patterns to 0. */
const clearingPainFor: Partial<Record<(typeof patternKeys)[number], keyof ClearingTest>> = {
  shoulderMobility: 'shoulderClearingPain',
  trunkStabilityPushUp: 'trunkExtensionClearingPain',
  rotaryStability: 'trunkFlexionClearingPain'
};

/**
 * Score every pattern. `score` is null when nothing is recorded. `highest` is the
 * best score still possible: a lower score is worse, so an unscored pattern could
 * still be 3, and a one-sided pattern can be no better than the side recorded.
 */
export function scorePatterns(patterns: FMSPatterns): PatternScore[] {
  return patternKeys.map((key, i) => {
    const definition = fmsPatterns[i];
    const p = patterns[key];
    const clearing = clearingPainFor[key];
    if (p.painDuringMovement) {
      return { definition, score: 0, highest: 0, complete: true, zeroedBy: 'pain' as const };
    }
    if (clearing && patterns.clearingTests[clearing]) {
      return { definition, score: 0, highest: 0, complete: true, zeroedBy: 'clearing' as const };
    }
    const sides = [p.leftScore, p.rightScore].filter((s) => s !== null);
    const score = sides.length > 0 ? Math.min(...sides) : p.score;
    const complete = score === 0 || (score !== null && sides.length !== 1);
    return { definition, score, highest: score ?? 3, complete, zeroedBy: '' as const };
  });
}

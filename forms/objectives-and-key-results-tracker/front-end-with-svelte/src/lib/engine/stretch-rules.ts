import type { FiredRule, RagBand, StretchTier } from './types';

const NAMES: Record<StretchTier, string> = { 1: 'COMMITTED', 2: 'ASPIRATIONAL', 3: 'MOONSHOT' };

export function gradeStretch(tier: StretchTier | null): [RagBand, FiredRule[]] {
  // A tier the scale does not have is read as tier 1, as gradeProgress does.
  const t = tier !== null && tier in NAMES ? tier : 1;
  return [
    'green',
    [
      {
        ruleId: `R-STRETCH-${NAMES[t]}`,
        instrument: 'stretch',
        grade: 'green',
        category: 'stretch',
        description: `Stretch tier: ${NAMES[t].toLowerCase()} (informational, modulates progress).`
      }
    ]
  ];
}

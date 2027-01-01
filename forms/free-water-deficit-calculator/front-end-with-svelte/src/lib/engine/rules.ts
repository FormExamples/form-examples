import type { AssessmentData, FiredRule } from './types.js';

const TBW_FACTOR: Record<string, number> = {
  'adult-male': 0.6,
  'adult-female': 0.5,
  'elderly-male': 0.5,
  'elderly-female': 0.45,
  child: 0.6
};

export function evaluateFreeWater(data: Partial<AssessmentData>) {
  const d = data || {};
  const f = d.fluid || ({} as Partial<AssessmentData['fluid']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const wt =
    typeof f.weightKg === 'number' && Number.isFinite(f.weightKg) && f.weightKg > 0
      ? f.weightKg
      : null;
  const na =
    typeof f.serumSodiumMmolL === 'number' &&
    Number.isFinite(f.serumSodiumMmolL) &&
    f.serumSodiumMmolL > 0
      ? f.serumSodiumMmolL
      : null;
  const group = f.tbwGroup || '';

  if (wt === null) missingItems.push('Body weight (kg)');
  if (na === null) missingItems.push('Serum sodium (mmol/L)');
  if (!group || !(group in TBW_FACTOR))
    missingItems.push('Total body water (TBW) demographic group');

  let deficitL: number | null = null;
  // In hyponatraemia there is no free-water deficit to estimate.
  if (wt !== null && na !== null && na >= 135 && group && group in TBW_FACTOR) {
    const tbw = wt * TBW_FACTOR[group];
    deficitL = Math.max(0, Math.round(tbw * (na / 140 - 1) * 100) / 100);
    firedRules.push({
      id: 'R-FWD-CALC',
      instrument: 'free-water-deficit',
      points: Math.round(deficitL * 10),
      band: '',
      category: 'water-deficit',
      description: `Estimated free water deficit = ${deficitL} L (TBW = ${tbw.toFixed(1)} L, current Na+ = ${na} mmol/L, target 140 mmol/L).`
    });
  }
  return { deficitL, currentNa: na, firedRules, missingItems };
}

import type { AssessmentData, FiredRule } from './types.js';

export function evaluateNeonateWeightLoss(data: Partial<AssessmentData>) {
  const d = data || {};
  const n = d.neonate || ({} as Partial<AssessmentData['neonate']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const birthG =
    typeof n.birthWeightGrams === 'number' &&
    Number.isFinite(n.birthWeightGrams) &&
    n.birthWeightGrams > 0
      ? n.birthWeightGrams
      : null;
  const currG =
    typeof n.currentWeightGrams === 'number' &&
    Number.isFinite(n.currentWeightGrams) &&
    n.currentWeightGrams > 0
      ? n.currentWeightGrams
      : null;
  const ageDays =
    typeof n.postnatalAgeDays === 'number' &&
    Number.isFinite(n.postnatalAgeDays) &&
    n.postnatalAgeDays >= 0
      ? n.postnatalAgeDays
      : null;

  if (birthG === null) missingItems.push('Birth weight (grams)');
  if (currG === null) missingItems.push('Current weight (grams)');
  if (ageDays === null) missingItems.push('Postnatal age (days)');

  let lossPct: number | null = null;
  let lossGrams: number | null = null;
  if (birthG !== null && currG !== null) {
    lossGrams = Math.round(birthG - currG);
    lossPct = Math.round((lossGrams / birthG) * 100 * 10) / 10;
    firedRules.push({
      id: 'R-NEO-WTL',
      instrument: 'nice-ng75-wt-loss',
      points: Math.round(Math.max(0, lossPct) * 10),
      band: '',
      category: 'weight-loss',
      description: `Postnatal weight change = ${lossPct >= 0 ? '-' : '+'}${Math.abs(lossPct)}% (${lossGrams} g from birth weight ${birthG} g).`
    });
  }
  return { lossPct, lossGrams, firedRules, missingItems };
}

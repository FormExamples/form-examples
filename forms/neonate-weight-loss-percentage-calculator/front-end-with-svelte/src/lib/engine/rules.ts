import type { AssessmentData, FiredRule } from './types.js';

export function evaluateNeonateWeightLoss(data: Partial<AssessmentData>) {
  const d = data || {};
  const n = d.neonate || ({} as Partial<AssessmentData['neonate']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  // Weights outside the input limits (most often kilograms typed as grams) are not used.
  const grams = (v: unknown, max: number) =>
    typeof v === 'number' && v >= 400 && v <= max ? v : null;
  const birthG = grams(n.birthWeightGrams, 6500);
  const currG = grams(n.currentWeightGrams, 8000);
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
  // NICE NG75: birth weight is expected to be regained by 3 weeks.
  const notRegained = ageDays !== null && ageDays > 21 && lossGrams !== null && lossGrams > 0;
  return { lossPct, lossGrams, notRegained, firedRules, missingItems };
}

import type { AssessmentData, FiredRule } from './types.js';

export function evaluateCaPo4(data: Partial<AssessmentData>) {
  const d = data || {};
  const m = d.mbd || ({} as Partial<AssessmentData['mbd']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const ca =
    typeof m.correctedCalciumMmolL === 'number' &&
    Number.isFinite(m.correctedCalciumMmolL) &&
    m.correctedCalciumMmolL > 0
      ? m.correctedCalciumMmolL
      : null;
  const po4 =
    typeof m.serumPhosphateMmolL === 'number' &&
    Number.isFinite(m.serumPhosphateMmolL) &&
    m.serumPhosphateMmolL > 0
      ? m.serumPhosphateMmolL
      : null;

  if (ca === null) missingItems.push('Corrected serum calcium (mmol/L)');
  if (po4 === null) missingItems.push('Serum phosphate (mmol/L)');

  let productMmol2: number | null = null;
  let productMg2: number | null = null;
  if (ca !== null && po4 !== null) {
    productMmol2 = Math.round(ca * po4 * 100) / 100;
    // Convert mmol/L -> mg/dL: Ca * 4.008, PO4 * 3.097 => product * 12.41
    productMg2 = Math.round(productMmol2 * 12.41 * 10) / 10;
    firedRules.push({
      id: 'R-MBD-CAPO4',
      instrument: 'ckd-mbd-ca-po4',
      points: Math.round(productMmol2 * 100),
      band: '',
      category: 'mineral-bone-product',
      description: `Ca × PO4 product = ${productMmol2} mmol²/L² (${productMg2} mg²/dL²; target <= 4.4 mmol²/L² / 55 mg²/dL²).`
    });
  }
  return { productMmol2, productMg2, caMmol: ca, po4Mmol: po4, firedRules, missingItems };
}

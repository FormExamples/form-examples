import type { AssessmentData, FiredRule } from './types.js';

export function evaluateUkeld(data: Partial<AssessmentData>) {
  const d = data || {};
  const l = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const inr = typeof l.inr === 'number' && Number.isFinite(l.inr) && l.inr > 0 ? l.inr : null;
  const cr =
    typeof l.creatinineUmolL === 'number' &&
    Number.isFinite(l.creatinineUmolL) &&
    l.creatinineUmolL > 0
      ? l.creatinineUmolL
      : null;
  const bili =
    typeof l.bilirubinUmolL === 'number' &&
    Number.isFinite(l.bilirubinUmolL) &&
    l.bilirubinUmolL > 0
      ? l.bilirubinUmolL
      : null;
  const na =
    typeof l.sodiumMmolL === 'number' && Number.isFinite(l.sodiumMmolL) && l.sodiumMmolL > 0
      ? l.sodiumMmolL
      : null;

  if (inr === null) missingItems.push('INR');
  if (cr === null) missingItems.push('Serum creatinine (µmol/L)');
  if (bili === null) missingItems.push('Serum bilirubin (µmol/L)');
  if (na === null) missingItems.push('Serum sodium (mmol/L)');

  let ukeld: number | null = null;
  if (inr !== null && cr !== null && bili !== null && na !== null) {
    // NHSBT bounds: Cr capped 400 umol/L, Na bounded 112-150 mmol/L
    const crClamped = Math.min(400, Math.max(1, cr));
    const naClamped = Math.min(150, Math.max(112, na));
    const raw =
      5.395 * Math.log(inr) +
      1.485 * Math.log(crClamped) +
      3.13 * Math.log(bili) -
      81.565 * Math.log(naClamped) +
      435;
    // Bands compare the unrounded value; the displayed whole number never crosses a threshold.
    ukeld = Math.round(raw);
    for (const limit of [49, 60]) {
      if (raw < limit && ukeld >= limit) ukeld = limit - 1;
    }
    firedRules.push({
      id: 'R-UKELD-CALC',
      instrument: 'nhsbt-ukeld',
      points: ukeld,
      band: '',
      category: 'liver-transplant-score',
      description: `NHSBT UKELD score = ${ukeld} (INR ${inr}, Cr ${crClamped} µmol/L, Bilirubin ${bili} µmol/L, Na+ ${naClamped} mmol/L; UK listing threshold >= 49).`
    });
  }
  return { ukeld, firedRules, missingItems };
}

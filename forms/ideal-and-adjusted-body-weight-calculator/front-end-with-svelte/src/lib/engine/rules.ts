import type { AssessmentData, FiredRule } from './types.js';

export function evaluateBodyWeights(data: Partial<AssessmentData>) {
  const d = data || {};
  const b = d.body || ({} as Partial<AssessmentData['body']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const ht =
    typeof b.heightCm === 'number' && Number.isFinite(b.heightCm) && b.heightCm > 0
      ? b.heightCm
      : null;
  const wt =
    typeof b.actualWeightKg === 'number' &&
    Number.isFinite(b.actualWeightKg) &&
    b.actualWeightKg > 0
      ? b.actualWeightKg
      : null;
  const sex = b.sex || '';

  if (ht === null) missingItems.push('Height (cm)');
  if (wt === null) missingItems.push('Actual body weight (kg)');
  if (!sex) missingItems.push('Biological sex');

  let ibwKg: number | null = null;
  let adjBwKg: number | null = null;
  let ardsVtMl: number | null = null;
  let pctOverIbw: number | null = null;
  let weightClass = '';
  // Devine starts at 5 ft: below it the result is an extrapolation.
  const shortStature = ht !== null && ht < 152.4;

  if (ht !== null && wt !== null && sex) {
    const base = sex === 'male' ? 50.0 : 45.5;
    const inchesOver60 = ht / 2.54 - 60;
    // Classify on the unrounded IBW and ratio; rounding is for display only.
    const ibwExact = Math.max(25, base + 2.3 * inchesOver60);
    weightClass =
      wt >= ibwExact * 1.2 - 1e-9 ? 'above' : wt < ibwExact - 1e-9 ? 'below' : 'aligned';
    ibwKg = Math.round(ibwExact * 10) / 10;
    adjBwKg = wt > ibwKg ? Math.round((ibwKg + 0.4 * (wt - ibwKg)) * 10) / 10 : wt;
    ardsVtMl = Math.round(ibwKg * 6);
    pctOverIbw = Math.round(((wt - ibwExact) / ibwExact) * 100);
    // Never display a percentage on the other side of a threshold from the band.
    if (weightClass !== 'above' && pctOverIbw >= 20) pctOverIbw = 19;
    if (weightClass === 'below' && pctOverIbw >= 0) pctOverIbw = -1;
    firedRules.push({
      id: 'R-IBW-DEVINE',
      instrument: 'devine-ibw',
      points: Math.round(ibwKg),
      band: '',
      category: 'body-weight-metrics',
      description: `Devine IBW/PBW = ${ibwKg} kg; Adjusted BW = ${adjBwKg} kg; ARDS 6 mL/kg PBW tidal volume = ${ardsVtMl} mL (${pctOverIbw >= 0 ? '+' : ''}${pctOverIbw}% vs IBW).`
    });
  }
  return {
    ibwKg,
    adjBwKg,
    ardsVtMl,
    pctOverIbw,
    weightClass,
    shortStature,
    heightCm: ht,
    firedRules,
    missingItems
  };
}

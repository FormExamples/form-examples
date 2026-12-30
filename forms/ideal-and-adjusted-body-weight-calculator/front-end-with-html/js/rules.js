export function evaluateBodyWeights(data) {
  const d = data || {};
  const b = d.body || ({});
  const firedRules = [];
  const missingItems = [];

  const ht = typeof b.heightCm === 'number' && Number.isFinite(b.heightCm) && b.heightCm > 0 ? b.heightCm : null;
  const wt = typeof b.actualWeightKg === 'number' && Number.isFinite(b.actualWeightKg) && b.actualWeightKg > 0 ? b.actualWeightKg : null;
  const sex = b.sex || '';

  if (ht === null) missingItems.push('Height (cm)');
  if (wt === null) missingItems.push('Actual body weight (kg)');
  if (!sex) missingItems.push('Biological sex');

  let ibwKg = null;
  let adjBwKg = null;
  let ardsVtMl = null;
  let pctOverIbw = null;

  if (ht !== null && wt !== null && sex) {
    const base = sex === 'male' ? 50.0 : 45.5;
    const inchesOver60 = ht / 2.54 - 60;
    ibwKg = Math.max(25, Math.round((base + 2.3 * inchesOver60) * 10) / 10);
    adjBwKg = wt > ibwKg ? Math.round((ibwKg + 0.4 * (wt - ibwKg)) * 10) / 10 : wt;
    ardsVtMl = Math.round(ibwKg * 6);
    pctOverIbw = Math.round(((wt - ibwKg) / ibwKg) * 100);
    firedRules.push({
      id: 'R-IBW-DEVINE',
      instrument: 'devine-ibw',
      points: Math.round(ibwKg),
      band: '',
      category: 'body-weight-metrics',
      description: `Devine IBW/PBW = ${ibwKg} kg; Adjusted BW = ${adjBwKg} kg; ARDS 6 mL/kg PBW tidal volume = ${ardsVtMl} mL (${pctOverIbw >= 0 ? '+' : ''}${pctOverIbw}% vs IBW).`
    });
  }
  return { ibwKg, adjBwKg, ardsVtMl, pctOverIbw, firedRules, missingItems };
}

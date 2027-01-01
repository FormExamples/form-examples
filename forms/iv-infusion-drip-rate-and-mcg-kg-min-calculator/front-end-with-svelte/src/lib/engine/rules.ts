import type { AssessmentData, FiredRule } from './types.js';

export function evaluateInfusion(data: Partial<AssessmentData>) {
  const d = data || {};
  const inf = d.infusion || ({} as Partial<AssessmentData['infusion']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const wt =
    typeof inf.weightKg === 'number' && Number.isFinite(inf.weightKg) && inf.weightKg > 0
      ? inf.weightKg
      : null;
  const dose =
    typeof inf.targetMcgKgMin === 'number' &&
    Number.isFinite(inf.targetMcgKgMin) &&
    inf.targetMcgKgMin > 0
      ? inf.targetMcgKgMin
      : null;
  const drugMg =
    typeof inf.drugAmountMg === 'number' &&
    Number.isFinite(inf.drugAmountMg) &&
    inf.drugAmountMg > 0
      ? inf.drugAmountMg
      : null;
  const volMl =
    typeof inf.diluentVolumeMl === 'number' &&
    Number.isFinite(inf.diluentVolumeMl) &&
    inf.diluentVolumeMl > 0
      ? inf.diluentVolumeMl
      : null;
  const highAlert = inf.isVasopressorOrHighAlert || '';

  if (wt === null) missingItems.push('Patient weight (kg)');
  if (dose === null) missingItems.push('Target dose (mcg/kg/min)');
  if (drugMg === null) missingItems.push('Total drug amount in bag/syringe (mg)');
  if (volMl === null) missingItems.push('Total diluent volume (mL)');
  if (!highAlert) missingItems.push('High-alert / vasopressor status');

  let mlPerHr: number | null = null;
  let concMcgPerMl: number | null = null;
  if (wt !== null && dose !== null && drugMg !== null && volMl !== null) {
    // Never compute from a rounded concentration: round only what is shown.
    const exactConc = (drugMg * 1000) / volMl;
    concMcgPerMl = Number(exactConc.toPrecision(4));
    mlPerHr = Math.round(((dose * wt * 60) / exactConc) * 100) / 100;
    firedRules.push({
      id: 'R-INF-RATE',
      instrument: 'iv-mcg-kg-min',
      points: Math.round(mlPerHr * 10),
      band: '',
      category: 'infusion-rate',
      description: `Pump rate = ${mlPerHr} mL/hr (${dose} mcg/kg/min × ${wt} kg at ${concMcgPerMl} mcg/mL).`
    });
  }
  return { mlPerHr, concMcgPerMl, highAlert, firedRules, missingItems };
}

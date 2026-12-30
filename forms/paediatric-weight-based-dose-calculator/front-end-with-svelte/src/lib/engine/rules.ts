import type { AssessmentData, FiredRule } from './types.js';

export function evaluatePaedDose(data: Partial<AssessmentData>) {
  const d = data || {};
  const p = d.dose || ({} as Partial<AssessmentData['dose']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const wt =
    typeof p.weightKg === 'number' && Number.isFinite(p.weightKg) && p.weightKg > 0
      ? p.weightKg
      : null;
  const mgKgDay =
    typeof p.mgPerKgPerDay === 'number' && Number.isFinite(p.mgPerKgPerDay) && p.mgPerKgPerDay > 0
      ? p.mgPerKgPerDay
      : null;
  const freq =
    typeof p.dosesPerDay === 'number' && Number.isFinite(p.dosesPerDay) && p.dosesPerDay > 0
      ? p.dosesPerDay
      : null;
  const maxSingle =
    typeof p.adultMaxSingleDoseMg === 'number' &&
    Number.isFinite(p.adultMaxSingleDoseMg) &&
    p.adultMaxSingleDoseMg > 0
      ? p.adultMaxSingleDoseMg
      : null;
  const concMgPer5Ml =
    typeof p.suspensionMgPer5Ml === 'number' &&
    Number.isFinite(p.suspensionMgPer5Ml) &&
    p.suspensionMgPer5Ml > 0
      ? p.suspensionMgPer5Ml
      : null;

  if (wt === null) missingItems.push('Child weight (kg)');
  if (mgKgDay === null) missingItems.push('Target dose (mg/kg/day)');
  if (freq === null) missingItems.push('Doses per day (1–6)');
  if (maxSingle === null) missingItems.push('Adult maximum single dose cap (mg)');
  if (concMgPer5Ml === null) missingItems.push('Liquid concentration (mg per 5 mL)');

  let singleDoseMg: number | null = null;
  let volumeMl: number | null = null;
  let capped = false;

  if (
    wt !== null &&
    mgKgDay !== null &&
    freq !== null &&
    maxSingle !== null &&
    concMgPer5Ml !== null
  ) {
    const rawSingle = (wt * mgKgDay) / freq;
    capped = rawSingle > maxSingle;
    singleDoseMg = Math.round(Math.min(rawSingle, maxSingle) * 10) / 10;
    volumeMl = Math.round((singleDoseMg / concMgPer5Ml) * 5 * 10) / 10;
    firedRules.push({
      id: 'R-PED-DOSE',
      instrument: 'paed-weight-dose',
      points: Math.round(singleDoseMg),
      band: '',
      category: 'paediatric-dosing',
      description: `Single dose = ${singleDoseMg} mg (${volumeMl} mL of ${concMgPer5Ml} mg/5 mL suspension, ${freq}×/day; capped at adult max: ${capped ? 'YES' : 'no'}).`
    });
  }
  return { singleDoseMg, volumeMl, capped, firedRules, missingItems };
}

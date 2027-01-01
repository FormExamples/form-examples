import type { AssessmentData, FiredRule } from './types.js';

// Thresholds are compared on the unrounded value: the shown value gains decimals
// until it falls on the same side of each one.
function showCrCl(exact: number): number {
  const sides = (x: number) => [x < 15, x < 30, x < 60].join();
  let scale = 10;
  while (scale < 1e6 && sides(Math.round(exact * scale) / scale) !== sides(exact)) scale *= 10;
  return Math.round(exact * scale) / scale;
}

export function evaluateCrCl(data: Partial<AssessmentData>) {
  const d = data || {};
  const p = d.params || ({} as Partial<AssessmentData['params']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const age =
    typeof p.ageYears === 'number' && Number.isFinite(p.ageYears) && p.ageYears > 0
      ? p.ageYears
      : null;
  const wt =
    typeof p.dosingWeightKg === 'number' &&
    Number.isFinite(p.dosingWeightKg) &&
    p.dosingWeightKg > 0
      ? p.dosingWeightKg
      : null;
  const scrUmol =
    typeof p.serumCreatinineUmolL === 'number' &&
    Number.isFinite(p.serumCreatinineUmolL) &&
    p.serumCreatinineUmolL > 0
      ? p.serumCreatinineUmolL
      : null;
  const sex = p.sex || '';

  if (age === null) missingItems.push('Age (years)');
  if (wt === null) missingItems.push('Dosing body weight (kg)');
  if (scrUmol === null) missingItems.push('Serum creatinine (µmol/L)');
  if (!sex) missingItems.push('Biological sex');

  let crcl: number | null = null;
  if (age !== null && wt !== null && scrUmol !== null && sex) {
    const scrMgDl = scrUmol / 88.4;
    const sexFactor = sex === 'female' ? 0.85 : 1.0;
    const raw = (((140 - age) * wt) / (72 * scrMgDl)) * sexFactor;
    crcl = showCrCl(Math.max(0, Number(raw.toFixed(9))));
    firedRules.push({
      id: 'R-CG-CRCL',
      instrument: 'cockcroft-gault',
      points: Math.round(crcl),
      band: '',
      category: 'creatinine-clearance',
      description: `Cockcroft-Gault CrCl = ${crcl} mL/min (age ${age}, weight ${wt} kg, SCr ${scrUmol} µmol/L = ${scrMgDl.toFixed(2)} mg/dL, sex factor ${sexFactor}).`
    });
  }
  return { crcl, age, firedRules, missingItems };
}

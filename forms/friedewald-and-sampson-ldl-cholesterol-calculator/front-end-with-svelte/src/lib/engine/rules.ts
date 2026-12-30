import type { AssessmentData, FiredRule } from './types.js';

export function evaluateLipids(data: Partial<AssessmentData>) {
  const d = data || {};
  const l = d.lipids || ({} as Partial<AssessmentData['lipids']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const tc =
    typeof l.totalCholesterolMmolL === 'number' &&
    Number.isFinite(l.totalCholesterolMmolL) &&
    l.totalCholesterolMmolL > 0
      ? l.totalCholesterolMmolL
      : null;
  const hdl =
    typeof l.hdlCholesterolMmolL === 'number' &&
    Number.isFinite(l.hdlCholesterolMmolL) &&
    l.hdlCholesterolMmolL > 0
      ? l.hdlCholesterolMmolL
      : null;
  const tg =
    typeof l.triglyceridesMmolL === 'number' &&
    Number.isFinite(l.triglyceridesMmolL) &&
    l.triglyceridesMmolL > 0
      ? l.triglyceridesMmolL
      : null;

  if (tc === null) missingItems.push('Total cholesterol (mmol/L)');
  if (hdl === null) missingItems.push('HDL cholesterol (mmol/L)');
  if (tg === null) missingItems.push('Triglycerides (mmol/L)');

  let ldlMmol: number | null = null;
  let nonHdlMmol: number | null = null;
  let methodUsed = '';

  if (tc !== null && hdl !== null && tg !== null) {
    nonHdlMmol = Math.max(0, Math.round((tc - hdl) * 100) / 100);
    // Convert mmol/L to mg/dL for NIH Sampson 2020 equation (TC/HDL *38.67, TG *88.57)
    const tcMg = tc * 38.67;
    const hdlMg = hdl * 38.67;
    const tgMg = tg * 88.57;
    const nonHdlMg = tcMg - hdlMg;
    const sampsonMg =
      tcMg / 0.948 -
      hdlMg / 0.971 -
      (tgMg / 8.56 + (tgMg * nonHdlMg) / 2140 - (tgMg * tgMg) / 16100) -
      9.44;
    const sampsonMmol = Math.max(0, Math.round((sampsonMg / 38.67) * 100) / 100);
    const friedewaldMmol = Math.max(0, Math.round((tc - hdl - tg / 2.2) * 100) / 100);

    if (tg >= 4.5) {
      methodUsed = 'sampson-2020';
      ldlMmol = sampsonMmol;
    } else {
      methodUsed = 'friedewald';
      ldlMmol = friedewaldMmol;
    }
    firedRules.push({
      id: 'R-LIP-LDL',
      instrument: 'ldl-calculator',
      points: Math.round(ldlMmol * 10),
      band: '',
      category: 'ldl-cholesterol',
      description: `Calculated LDL-C = ${ldlMmol} mmol/L via ${methodUsed} (Sampson=${sampsonMmol}, Friedewald=${friedewaldMmol}, Non-HDL-C=${nonHdlMmol} mmol/L).`
    });
  }
  return { ldlMmol, nonHdlMmol, tgMmol: tg, methodUsed, firedRules, missingItems };
}

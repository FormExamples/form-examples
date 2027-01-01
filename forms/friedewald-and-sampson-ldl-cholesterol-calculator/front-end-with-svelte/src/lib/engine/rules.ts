import type { AssessmentData, FiredRule } from './types.js';

// NIH Sampson 2020 is validated for triglycerides up to 800 mg/dL (9.03 mmol/L).
const SAMPSON_TG_LIMIT_MG_DL = 800;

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
  // The unrounded LDL-C, which the thresholds are compared with.
  let ldlExact: number | null = null;
  let nonHdlMmol: number | null = null;
  let methodUsed = '';
  // Why LDL-C was withheld although every input was given.
  let withheldReason = '';

  // HDL-C is one part of total cholesterol, so it cannot reach it.
  const hdlImpossible = tc !== null && hdl !== null && hdl >= tc;
  if (hdlImpossible) withheldReason = 'hdl-not-below-total';

  if (tc !== null && hdl !== null && tg !== null && !hdlImpossible) {
    nonHdlMmol = Math.round((tc - hdl) * 100) / 100;
    // Convert mmol/L to mg/dL for NIH Sampson 2020 equation (TC/HDL *38.67, TG *88.57)
    const tcMg = tc * 38.67;
    const hdlMg = hdl * 38.67;
    const tgMg = tg * 88.57;
    const nonHdlMg = tcMg - hdlMg;
    const sampsonRaw =
      (tcMg / 0.948 -
        hdlMg / 0.971 -
        (tgMg / 8.56 + (tgMg * nonHdlMg) / 2140 - (tgMg * tgMg) / 16100) -
        9.44) /
      38.67;
    const friedewaldRaw = tc - hdl - tg / 2.2;
    const method = tg >= 4.5 ? 'sampson-2020' : 'friedewald';
    // Removes floating-point noise only, so an exact boundary stays exact.
    const exact = Number((method === 'sampson-2020' ? sampsonRaw : friedewaldRaw).toFixed(9));

    if (tgMg > SAMPSON_TG_LIMIT_MG_DL) {
      withheldReason = 'triglycerides-above-sampson-limit';
    } else if (exact <= 0) {
      withheldReason = 'non-positive-ldl';
    } else {
      methodUsed = method;
      ldlExact = exact;
      ldlMmol = Math.round(exact * 100) / 100;
      const show = (value: number) => (value > 0 ? Math.round(value * 100) / 100 : 'not valid');
      firedRules.push({
        id: 'R-LIP-LDL',
        instrument: 'ldl-calculator',
        points: Math.round(ldlMmol * 10),
        band: '',
        category: 'ldl-cholesterol',
        description: `Calculated LDL-C = ${ldlMmol} mmol/L via ${methodUsed} (Sampson=${show(sampsonRaw)}, Friedewald=${show(friedewaldRaw)}, Non-HDL-C=${nonHdlMmol} mmol/L).`
      });
    }
  }
  return {
    ldlMmol,
    ldlExact,
    nonHdlMmol,
    tgMmol: tg,
    methodUsed,
    withheldReason,
    firedRules,
    missingItems
  };
}

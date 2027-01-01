// Removes floating-point noise only; cut-offs are compared on unrounded ratios.
const clean = (value) => Math.round(value * 1e9) / 1e9;

// Two decimal places for display, truncated instead when rounding up would
// show a ratio on the wrong side of a cut-off.
function display(value, cutoffs) {
  const rounded = Math.round(value * 100) / 100;
  return cutoffs.some((cut) => value < cut && rounded >= cut)
    ? Math.floor(value * 100) / 100
    : rounded;
}

export function evaluateCentralAdiposity(data) {
  const d = data || {};
  const m = d.measures || ({});
  const firedRules = [];
  const missingItems = [];

  const waist = typeof m.waistCm === 'number' && Number.isFinite(m.waistCm) && m.waistCm > 0 ? m.waistCm : null;
  const hip = typeof m.hipCm === 'number' && Number.isFinite(m.hipCm) && m.hipCm > 0 ? m.hipCm : null;
  const height = typeof m.heightCm === 'number' && Number.isFinite(m.heightCm) && m.heightCm > 0 ? m.heightCm : null;
  const sex = m.sex || '';

  if (waist === null) missingItems.push('Waist circumference (cm)');
  if (hip === null) missingItems.push('Hip circumference (cm)');
  if (height === null) missingItems.push('Height (cm)');
  if (!sex) missingItems.push('Biological sex');

  let whtr = null;
  let whr = null;
  let whtrExact = null;
  let whrHigh = false;
  if (waist !== null && hip !== null && height !== null && sex) {
    whtrExact = clean(waist / height);
    whtr = display(whtrExact, [0.5, 0.6]);
    const whrExact = clean(waist / hip);
    const whrCutoff = sex === 'male' ? 0.9 : sex === 'female' ? 0.85 : null;
    whr = display(whrExact, whrCutoff === null ? [] : [whrCutoff]);
    whrHigh = whrCutoff !== null && whrExact >= whrCutoff;
    firedRules.push({
      id: 'R-WHTR-CALC',
      instrument: 'nice-whtr-whr',
      points: Math.round(whtr * 100),
      band: '',
      category: 'central-adiposity',
      description: `Waist-to-Height Ratio = ${whtr} (NICE NG246 healthy < 0.50); WHO Waist-to-Hip Ratio = ${whr}.`
    });
  }
  return { whtr, whtrExact, whr, sex, whrHigh, firedRules, missingItems };
}

export function evaluateApri(data) {
  const d = data || {};
  const l = d.labs || ({});
  const firedRules = [];
  const missingItems = [];

  const ast = typeof l.astUL === 'number' && Number.isFinite(l.astUL) && l.astUL > 0 ? l.astUL : null;
  const uln = typeof l.astUpperLimitNormalUL === 'number' && Number.isFinite(l.astUpperLimitNormalUL) && l.astUpperLimitNormalUL > 0 ? l.astUpperLimitNormalUL : null;
  const plt = typeof l.platelets10e9L === 'number' && Number.isFinite(l.platelets10e9L) && l.platelets10e9L > 0 ? l.platelets10e9L : null;

  if (ast === null) missingItems.push('Serum AST (U/L)');
  if (uln === null) missingItems.push('Laboratory AST upper limit of normal (U/L)');
  if (plt === null) missingItems.push('Platelet count (×10^9/L)');

  let apri = null;
  if (ast !== null && uln !== null && plt !== null) {
    apri = Math.round((((ast / uln) / plt) * 100) * 100) / 100;
    firedRules.push({
      id: 'R-APRI-CALC',
      instrument: 'who-apri',
      points: Math.round(apri * 100),
      band: '',
      category: 'liver-fibrosis',
      description: `APRI = ${apri} ((AST ${ast} / ULN ${uln}) ÷ Platelets ${plt} × 100).`
    });
  }
  return { apri, firedRules, missingItems };
}

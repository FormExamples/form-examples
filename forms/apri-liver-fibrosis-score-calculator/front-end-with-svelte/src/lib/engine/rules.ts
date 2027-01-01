import type { AssessmentData, FiredRule } from './types.js';

export function evaluateApri(data: Partial<AssessmentData>) {
  const d = data || {};
  const l = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const ast =
    typeof l.astUL === 'number' && Number.isFinite(l.astUL) && l.astUL > 0 ? l.astUL : null;
  const uln =
    typeof l.astUpperLimitNormalUL === 'number' &&
    Number.isFinite(l.astUpperLimitNormalUL) &&
    l.astUpperLimitNormalUL > 0
      ? l.astUpperLimitNormalUL
      : null;
  const plt =
    typeof l.platelets10e9L === 'number' &&
    Number.isFinite(l.platelets10e9L) &&
    l.platelets10e9L > 0
      ? l.platelets10e9L
      : null;

  if (ast === null) missingItems.push('Serum AST (U/L)');
  if (uln === null) missingItems.push('Laboratory AST upper limit of normal (U/L)');
  if (plt === null) missingItems.push('Platelet count (×10^9/L)');

  let apri: number | null = null;
  // The unrounded APRI, which the cut-offs are compared with.
  let apriExact: number | null = null;
  if (ast !== null && uln !== null && plt !== null) {
    // Removes floating-point noise only, so an exact cut-off stays exact.
    apriExact = Number(((ast / uln / plt) * 100).toFixed(9));
    // Two decimals for display, more only if two would cross a cut-off.
    let scale = 100;
    while (
      scale < 1e6 &&
      [0.5, 1].some((c) => Math.round(apriExact! * scale) / scale > c !== apriExact! > c)
    ) {
      scale *= 10;
    }
    apri = Math.round(apriExact * scale) / scale;
    firedRules.push({
      id: 'R-APRI-CALC',
      instrument: 'who-apri',
      points: Math.round(apri * 100),
      band: '',
      category: 'liver-fibrosis',
      description: `APRI = ${apri} ((AST ${ast} / ULN ${uln}) ÷ Platelets ${plt} × 100).`
    });
  }
  return { apri, apriExact, firedRules, missingItems };
}

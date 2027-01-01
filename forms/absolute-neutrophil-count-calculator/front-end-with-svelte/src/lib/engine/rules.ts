import type { AssessmentData, FiredRule } from './types.js';

// NICE CG151: neutropenic sepsis is a neutrophil count of 0.5 x10^9/L or lower.
function showAnc(exact: number): number {
  const sides = (x: number) => [x <= 0.5, x < 1, x < 1.5].join();
  let scale = 100;
  while (scale < 1e6 && sides(Math.round(exact * scale) / scale) !== sides(exact)) scale *= 10;
  return Math.round(exact * scale) / scale;
}

export function evaluateAnc(data: Partial<AssessmentData>) {
  const d = data || {};
  const c = d.cbc || ({} as Partial<AssessmentData['cbc']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const wbc =
    typeof c.wbc10e9L === 'number' && Number.isFinite(c.wbc10e9L) && c.wbc10e9L >= 0
      ? c.wbc10e9L
      : null;
  const segs =
    typeof c.segmentedNeutrophilsPct === 'number' &&
    Number.isFinite(c.segmentedNeutrophilsPct) &&
    c.segmentedNeutrophilsPct >= 0
      ? c.segmentedNeutrophilsPct
      : null;
  const bands =
    typeof c.bandsPct === 'number' && Number.isFinite(c.bandsPct) && c.bandsPct >= 0
      ? c.bandsPct
      : null;
  const febrile = c.febrileOrUnwell || '';

  if (wbc === null) missingItems.push('Total WBC (×10^9/L)');
  if (segs === null) missingItems.push('Segmented neutrophils (%)');
  if (bands === null) missingItems.push('Band neutrophils (%)');
  if (!febrile) missingItems.push('Fever (>= 38.0 C) or sepsis signs status');

  let anc: number | null = null;
  let ancExact: number | null = null;
  if (wbc !== null && segs !== null && bands !== null) {
    const pct = Math.min(100, segs + bands);
    // Thresholds are compared on ancExact; anc is for display and never crosses one.
    ancExact = Number((wbc * (pct / 100)).toFixed(9));
    anc = showAnc(ancExact);
    firedRules.push({
      id: 'R-ANC-CALC',
      instrument: 'anc-calculator',
      points: Math.round(anc * 100),
      band: '',
      category: 'neutrophil-count',
      description: `Absolute Neutrophil Count (ANC) = ${anc} ×10^9/L (${Math.round(anc * 1000)} cells/µL; WBC ${wbc} × (${segs}% + ${bands}%)).`
    });
  }
  return { anc, ancExact, febrile, firedRules, missingItems };
}

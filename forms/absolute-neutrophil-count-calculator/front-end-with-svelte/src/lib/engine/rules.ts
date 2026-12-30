import type { AssessmentData, FiredRule } from './types.js';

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
  if (wbc !== null && segs !== null && bands !== null) {
    const pct = Math.min(100, segs + bands);
    anc = Math.round(wbc * (pct / 100) * 100) / 100;
    firedRules.push({
      id: 'R-ANC-CALC',
      instrument: 'anc-calculator',
      points: Math.round(anc * 100),
      band: '',
      category: 'neutrophil-count',
      description: `Absolute Neutrophil Count (ANC) = ${anc} ×10^9/L (${Math.round(anc * 1000)} cells/µL; WBC ${wbc} × (${segs}% + ${bands}%)).`
    });
  }
  return { anc, febrile, firedRules, missingItems };
}

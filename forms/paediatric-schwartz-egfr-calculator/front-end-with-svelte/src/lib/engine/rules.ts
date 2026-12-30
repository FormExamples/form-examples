import type { AssessmentData, FiredRule } from './types.js';

export function evaluateSchwartz(data: Partial<AssessmentData>) {
  const d = data || {};
  const r = d.renal || ({} as Partial<AssessmentData['renal']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const ht =
    typeof r.heightCm === 'number' && Number.isFinite(r.heightCm) && r.heightCm > 0
      ? r.heightCm
      : null;
  const scrUmol =
    typeof r.serumCreatinineUmolL === 'number' &&
    Number.isFinite(r.serumCreatinineUmolL) &&
    r.serumCreatinineUmolL > 0
      ? r.serumCreatinineUmolL
      : null;

  if (ht === null) missingItems.push('Child height (cm)');
  if (scrUmol === null) missingItems.push('IDMS-traceable serum creatinine (µmol/L)');

  let egfr: number | null = null;
  if (ht !== null && scrUmol !== null) {
    // Bedside Schwartz 2009: 0.413 * Height_cm / SCr_mgdL = 36.5 * Height_cm / SCr_umolL
    egfr = Math.round(((36.5 * ht) / scrUmol) * 10) / 10;
    firedRules.push({
      id: 'R-SCHW-EGFR',
      instrument: 'bedside-schwartz',
      points: Math.round(egfr),
      band: '',
      category: 'paediatric-egfr',
      description: `Bedside Schwartz eGFR = ${egfr} mL/min/1.73m² (height ${ht} cm, SCr ${scrUmol} µmol/L).`
    });
  }
  return { egfr, firedRules, missingItems };
}

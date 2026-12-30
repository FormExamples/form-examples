import type { AssessmentData, FiredRule } from './types.js';

export function evaluateFena(data: Partial<AssessmentData>) {
  const d = data || {};
  const l = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const sNa =
    typeof l.serumSodiumMmolL === 'number' &&
    Number.isFinite(l.serumSodiumMmolL) &&
    l.serumSodiumMmolL > 0
      ? l.serumSodiumMmolL
      : null;
  const uNa =
    typeof l.urineSodiumMmolL === 'number' &&
    Number.isFinite(l.urineSodiumMmolL) &&
    l.urineSodiumMmolL >= 0
      ? l.urineSodiumMmolL
      : null;
  const sCr =
    typeof l.serumCreatinineUmolL === 'number' &&
    Number.isFinite(l.serumCreatinineUmolL) &&
    l.serumCreatinineUmolL > 0
      ? l.serumCreatinineUmolL
      : null;
  const uCr =
    typeof l.urineCreatinineMmolL === 'number' &&
    Number.isFinite(l.urineCreatinineMmolL) &&
    l.urineCreatinineMmolL > 0
      ? l.urineCreatinineMmolL
      : null;
  const sUrea =
    typeof l.serumUreaMmolL === 'number' &&
    Number.isFinite(l.serumUreaMmolL) &&
    l.serumUreaMmolL > 0
      ? l.serumUreaMmolL
      : null;
  const uUrea =
    typeof l.urineUreaMmolL === 'number' &&
    Number.isFinite(l.urineUreaMmolL) &&
    l.urineUreaMmolL >= 0
      ? l.urineUreaMmolL
      : null;
  const onDiuretics = l.onDiuretics || '';

  if (sNa === null) missingItems.push('Serum sodium (mmol/L)');
  if (uNa === null) missingItems.push('Urine sodium (mmol/L)');
  if (sCr === null) missingItems.push('Serum creatinine (µmol/L)');
  if (uCr === null) missingItems.push('Urine creatinine (mmol/L)');
  if (sUrea === null) missingItems.push('Serum urea (mmol/L)');
  if (uUrea === null) missingItems.push('Urine urea (mmol/L)');
  if (!onDiuretics) missingItems.push('Recent diuretic therapy status');

  let fena: number | null = null;
  let feurea: number | null = null;
  if (sNa !== null && uNa !== null && sCr !== null && uCr !== null) {
    // Convert uCr mmol/L -> umol/L (*1000) so SCr/UCr are identical units
    fena = Math.round(((100 * uNa * sCr) / (sNa * (uCr * 1000))) * 100) / 100;
    firedRules.push({
      id: 'R-AKI-FENA',
      instrument: 'fena-feurea',
      points: Math.round(fena * 10),
      band: '',
      category: 'fena',
      description: `FENa = ${fena}% (pre-renal <1%, indeterminate 1–2%, intrinsic ATN >2%).`
    });
  }
  if (sUrea !== null && uUrea !== null && sCr !== null && uCr !== null) {
    feurea = Math.round(((100 * uUrea * sCr) / (sUrea * (uCr * 1000))) * 10) / 10;
    firedRules.push({
      id: 'R-AKI-FEUREA',
      instrument: 'fena-feurea',
      points: Math.round(feurea),
      band: '',
      category: 'feurea',
      description: `FEUrea = ${feurea}% (pre-renal <=35%, indeterminate 36–50%, intrinsic ATN >50%).`
    });
  }
  const primaryPct = onDiuretics === 'yes' ? feurea : fena;
  return { fena, feurea, onDiuretics, primaryPct, firedRules, missingItems };
}

import type { AssessmentData, FiredRule } from './types.js';

export function evaluatePhenytoin(data: Partial<AssessmentData>) {
  const d = data || {};
  const p = d.tdm || ({} as Partial<AssessmentData['tdm']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const total =
    typeof p.measuredPhenytoinMgL === 'number' &&
    Number.isFinite(p.measuredPhenytoinMgL) &&
    p.measuredPhenytoinMgL > 0
      ? p.measuredPhenytoinMgL
      : null;
  const albGL =
    typeof p.serumAlbuminGL === 'number' &&
    Number.isFinite(p.serumAlbuminGL) &&
    p.serumAlbuminGL > 0
      ? p.serumAlbuminGL
      : null;
  const esrd = p.crclUnder10 || '';

  if (total === null) missingItems.push('Measured total phenytoin (mg/L)');
  if (albGL === null) missingItems.push('Serum albumin (g/L)');
  if (!esrd) missingItems.push('Severe renal failure (CrCl < 10 mL/min) status');

  let correctedMgL: number | null = null;
  if (total !== null && albGL !== null && esrd) {
    const albGDl = albGL / 10;
    const coeff = esrd === 'yes' ? 0.1 : 0.2;
    const denom = coeff * albGDl + 0.1;
    correctedMgL = Math.round((total / denom) * 10) / 10;
    firedRules.push({
      id: 'R-PHEN-WT',
      instrument: 'winter-tozer',
      points: Math.round(correctedMgL),
      band: '',
      category: 'corrected-phenytoin',
      description: `Winter-Tozer corrected phenytoin = ${correctedMgL} mg/L (measured ${total} mg/L, albumin ${albGL} g/L, CrCl < 10 coeff ${coeff}; therapeutic 10–20 mg/L).`
    });
  }
  return { correctedMgL, esrd, firedRules, missingItems };
}

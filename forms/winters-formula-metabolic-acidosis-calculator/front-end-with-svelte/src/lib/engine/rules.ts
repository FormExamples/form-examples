import type { AssessmentData, FiredRule } from './types.js';

export function evaluateWinters(data: Partial<AssessmentData>) {
  const d = data || {};
  const abg = d.abg || ({} as Partial<AssessmentData['abg']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const hco3 =
    typeof abg.bicarbonateMmolL === 'number' &&
    Number.isFinite(abg.bicarbonateMmolL) &&
    abg.bicarbonateMmolL > 0
      ? abg.bicarbonateMmolL
      : null;
  const paco2 =
    typeof abg.actualPaco2MmHg === 'number' &&
    Number.isFinite(abg.actualPaco2MmHg) &&
    abg.actualPaco2MmHg > 0
      ? abg.actualPaco2MmHg
      : null;

  if (hco3 === null) missingItems.push('Serum bicarbonate HCO3- (mmol/L)');
  if (paco2 === null) missingItems.push('Measured arterial PaCO2 (mmHg)');

  let expectedPaco2: number | null = null;
  let low: number | null = null;
  let high: number | null = null;
  if (hco3 !== null) {
    expectedPaco2 = Math.round((1.5 * hco3 + 8) * 10) / 10;
    low = Math.round((expectedPaco2 - 2) * 10) / 10;
    high = Math.round((expectedPaco2 + 2) * 10) / 10;
    firedRules.push({
      id: 'R-WINT-EXP',
      instrument: 'winters-formula',
      points: Math.round(expectedPaco2),
      band: '',
      category: 'respiratory-compensation',
      description: `Winter's expected PaCO2 = ${expectedPaco2} mmHg (acceptable range ${low}–${high} mmHg for HCO3- ${hco3} mmol/L).`
    });
  }
  // Winter's formula predicts compensation for a metabolic acidosis (HCO3- below 22) only.
  const notAcidotic = hco3 !== null && hco3 >= 22;
  return {
    expectedPaco2,
    low,
    high,
    actualPaco2: paco2,
    hco3,
    notAcidotic,
    firedRules,
    missingItems
  };
}

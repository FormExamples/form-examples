import type { AssessmentData, FiredRule } from './types.js';

export function evaluateGasExchange(data: Partial<AssessmentData>) {
  const d = data || {};
  const g = d.gas || ({} as Partial<AssessmentData['gas']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const age =
    typeof g.ageYears === 'number' && Number.isFinite(g.ageYears) && g.ageYears > 0
      ? g.ageYears
      : null;
  const fio2Pct =
    typeof g.fio2Percent === 'number' && Number.isFinite(g.fio2Percent) && g.fio2Percent >= 21
      ? g.fio2Percent
      : null;
  const pao2 =
    typeof g.pao2MmHg === 'number' && Number.isFinite(g.pao2MmHg) && g.pao2MmHg > 0
      ? g.pao2MmHg
      : null;
  const paco2 =
    typeof g.paco2MmHg === 'number' && Number.isFinite(g.paco2MmHg) && g.paco2MmHg > 0
      ? g.paco2MmHg
      : null;

  if (age === null) missingItems.push('Age (years)');
  if (fio2Pct === null) missingItems.push('FiO2 (%)');
  if (pao2 === null) missingItems.push('Arterial PaO2 (mmHg)');
  if (paco2 === null) missingItems.push('Arterial PaCO2 (mmHg)');

  let pfRatio: number | null = null;
  let aaGradient: number | null = null;
  let expectedAa: number | null = null;

  if (fio2Pct !== null && pao2 !== null) {
    const fio2 = fio2Pct / 100;
    pfRatio = Math.round(pao2 / fio2);
    firedRules.push({
      id: 'R-GAS-PF',
      instrument: 'aa-pf-calculator',
      points: pfRatio,
      band: '',
      category: 'pf-ratio',
      description: `PaO2/FiO2 (P/F) ratio = ${pfRatio} mmHg (Berlin ARDS: <=300 mild, <=200 moderate, <=100 severe).`
    });
    if (paco2 !== null && age !== null) {
      // Alveolar gas equation at sea level (Patm 760, PH2O 47, RQ 0.8)
      const pAlveolarO2 = fio2 * (760 - 47) - paco2 / 0.8;
      aaGradient = Math.round((pAlveolarO2 - pao2) * 10) / 10;
      expectedAa = Math.round((age / 4 + 4) * 10) / 10;
      firedRules.push({
        id: 'R-GAS-AA',
        instrument: 'aa-pf-calculator',
        points: Math.round(aaGradient),
        band: '',
        category: 'aa-gradient',
        description: `A-a O2 gradient = ${aaGradient} mmHg (age-expected upper normal <= ${expectedAa} mmHg).`
      });
    }
  }
  return { pfRatio, aaGradient, expectedAa, pao2, paco2, firedRules, missingItems };
}

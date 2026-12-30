import type { AssessmentData, FiredRule } from './types.js';

export function evaluateBasdai(data: Partial<AssessmentData>) {
  const d = data || {};
  const b = d.basdai || ({} as Partial<AssessmentData['basdai']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const q1 = typeof b.q1Fatigue === 'number' && Number.isFinite(b.q1Fatigue) ? b.q1Fatigue : null;
  const q2 =
    typeof b.q2SpinalPain === 'number' && Number.isFinite(b.q2SpinalPain) ? b.q2SpinalPain : null;
  const q3 =
    typeof b.q3PeripheralPain === 'number' && Number.isFinite(b.q3PeripheralPain)
      ? b.q3PeripheralPain
      : null;
  const q4 =
    typeof b.q4Enthesitis === 'number' && Number.isFinite(b.q4Enthesitis) ? b.q4Enthesitis : null;
  const q5 =
    typeof b.q5StiffnessSeverity === 'number' && Number.isFinite(b.q5StiffnessSeverity)
      ? b.q5StiffnessSeverity
      : null;
  const q6 =
    typeof b.q6StiffnessDuration === 'number' && Number.isFinite(b.q6StiffnessDuration)
      ? b.q6StiffnessDuration
      : null;

  if (q1 === null) missingItems.push('Q1 Fatigue');
  if (q2 === null) missingItems.push('Q2 Neck/back/hip pain');
  if (q3 === null) missingItems.push('Q3 Peripheral joint pain/swelling');
  if (q4 === null) missingItems.push('Q4 Localized tenderness (enthesitis)');
  if (q5 === null) missingItems.push('Q5 Morning stiffness severity');
  if (q6 === null) missingItems.push('Q6 Morning stiffness duration');

  let basdai: number | null = null;
  if (q1 !== null && q2 !== null && q3 !== null && q4 !== null && q5 !== null && q6 !== null) {
    basdai = Math.round(((q1 + q2 + q3 + q4 + (q5 + q6) / 2) / 5) * 100) / 100;
    firedRules.push({
      id: 'R-BASDAI-CALC',
      instrument: 'basdai',
      points: Math.round(basdai * 10),
      band: '',
      category: 'axial-spa-activity',
      description: `BASDAI = ${basdai} / 10 (stiffness mean = ${((q5 + q6) / 2).toFixed(1)}).`
    });
  }
  return { basdai, firedRules, missingItems };
}

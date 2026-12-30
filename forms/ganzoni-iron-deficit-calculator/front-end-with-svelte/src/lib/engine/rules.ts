import type { AssessmentData, FiredRule } from './types.js';

export function evaluateGanzoni(data: Partial<AssessmentData>) {
  const d = data || {};
  const g = d.iron || ({} as Partial<AssessmentData['iron']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const wt =
    typeof g.weightKg === 'number' && Number.isFinite(g.weightKg) && g.weightKg > 0
      ? g.weightKg
      : null;
  const targetHb =
    typeof g.targetHbGDl === 'number' && Number.isFinite(g.targetHbGDl) && g.targetHbGDl > 0
      ? g.targetHbGDl
      : null;
  const actualHb =
    typeof g.actualHbGDl === 'number' && Number.isFinite(g.actualHbGDl) && g.actualHbGDl > 0
      ? g.actualHbGDl
      : null;

  if (wt === null) missingItems.push('Body weight (kg)');
  if (targetHb === null) missingItems.push('Target haemoglobin (g/dL)');
  if (actualHb === null) missingItems.push('Actual haemoglobin (g/dL)');

  let totalIronMg: number | null = null;
  if (wt !== null && targetHb !== null && actualHb !== null) {
    const stores = wt >= 35 ? 500 : Math.round(15 * wt);
    const hbGap = Math.max(0, targetHb - actualHb);
    totalIronMg = Math.round(wt * hbGap * 2.4 + stores);
    firedRules.push({
      id: 'R-GANZ-CALC',
      instrument: 'ganzoni-formula',
      points: totalIronMg,
      band: '',
      category: 'iron-deficit',
      description: `Ganzoni total elemental iron deficit = ${totalIronMg} mg (weight ${wt} kg, Hb gap ${hbGap.toFixed(1)} g/dL, iron stores ${stores} mg).`
    });
  }
  return { totalIronMg, firedRules, missingItems };
}

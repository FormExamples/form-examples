import type { AssessmentData, FiredRule } from './types.js';

export function evaluateHollidaySegar(data: Partial<AssessmentData>) {
  const d = data || {};
  const f = d.fluid || ({} as Partial<AssessmentData['fluid']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const wt =
    typeof f.weightKg === 'number' && Number.isFinite(f.weightKg) && f.weightKg > 0
      ? f.weightKg
      : null;
  const restriction = f.fluidRestriction || '';

  if (wt === null) missingItems.push('Body weight (kg)');
  if (!restriction) missingItems.push('Fluid restriction / SIADH status');

  let mlPerHr: number | null = null;
  let mlPerDay: number | null = null;
  if (wt !== null && restriction) {
    const baseHr = wt <= 10 ? wt * 4 : wt <= 20 ? 40 + (wt - 10) * 2 : 60 + (wt - 20);
    const factor = restriction === 'two-thirds' ? 2 / 3 : 1.0;
    // The 100 mL/h ceiling applies to full maintenance, before any restriction.
    const exactHr = Math.min(100, baseHr) * factor;
    mlPerHr = Math.round(exactHr * 10) / 10;
    mlPerDay = Math.round(exactHr * 24);
    firedRules.push({
      id: 'R-HS-421',
      instrument: 'holliday-segar',
      points: Math.round(mlPerHr),
      band: '',
      category: 'maintenance-rate',
      description: `Holliday-Segar 4-2-1 maintenance rate = ${mlPerHr} mL/hr (${mlPerDay} mL/24h; capped at 100 mL/hr max routine maintenance; restriction: ${restriction}).`
    });
  }
  return { mlPerHr, mlPerDay, weightKg: wt, restriction, firedRules, missingItems };
}

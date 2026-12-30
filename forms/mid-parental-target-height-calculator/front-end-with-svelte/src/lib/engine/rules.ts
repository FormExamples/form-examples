import type { AssessmentData, FiredRule } from './types.js';

export function evaluateMidParentalHeight(data: Partial<AssessmentData>) {
  const d = data || {};
  const g = d.growth || ({} as Partial<AssessmentData['growth']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const mom =
    typeof g.motherHeightCm === 'number' &&
    Number.isFinite(g.motherHeightCm) &&
    g.motherHeightCm > 0
      ? g.motherHeightCm
      : null;
  const dad =
    typeof g.fatherHeightCm === 'number' &&
    Number.isFinite(g.fatherHeightCm) &&
    g.fatherHeightCm > 0
      ? g.fatherHeightCm
      : null;
  const sex = g.childSex || '';

  if (mom === null) missingItems.push('Mother height (cm)');
  if (dad === null) missingItems.push('Father height (cm)');
  if (!sex) missingItems.push('Child biological sex');

  let targetCm: number | null = null;
  let lowCm: number | null = null;
  let highCm: number | null = null;
  let gapCm: number | null = null;

  if (mom !== null && dad !== null && sex) {
    const adj = sex === 'male' ? 13 : -13;
    targetCm = Math.round(((mom + dad + adj) / 2) * 10) / 10;
    lowCm = Math.round((targetCm - 8.5) * 10) / 10;
    highCm = Math.round((targetCm + 8.5) * 10) / 10;
    gapCm = Math.round(Math.abs(dad - mom) * 10) / 10;
    firedRules.push({
      id: 'R-MPH-TANNER',
      instrument: 'tanner-mph',
      points: Math.round(targetCm),
      band: '',
      category: 'genetic-target-height',
      description: `Tanner mid-parental target height = ${targetCm} cm (95% range ${lowCm}–${highCm} cm; sex=${sex}).`
    });
  }
  return { targetCm, lowCm, highCm, gapCm, firedRules, missingItems };
}

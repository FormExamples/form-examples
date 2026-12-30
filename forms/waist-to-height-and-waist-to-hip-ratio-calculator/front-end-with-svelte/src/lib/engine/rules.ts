import type { AssessmentData, FiredRule } from './types.js';

export function evaluateCentralAdiposity(data: Partial<AssessmentData>) {
  const d = data || {};
  const m = d.measures || ({} as Partial<AssessmentData['measures']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const waist =
    typeof m.waistCm === 'number' && Number.isFinite(m.waistCm) && m.waistCm > 0 ? m.waistCm : null;
  const hip =
    typeof m.hipCm === 'number' && Number.isFinite(m.hipCm) && m.hipCm > 0 ? m.hipCm : null;
  const height =
    typeof m.heightCm === 'number' && Number.isFinite(m.heightCm) && m.heightCm > 0
      ? m.heightCm
      : null;
  const sex = m.sex || '';

  if (waist === null) missingItems.push('Waist circumference (cm)');
  if (hip === null) missingItems.push('Hip circumference (cm)');
  if (height === null) missingItems.push('Height (cm)');
  if (!sex) missingItems.push('Biological sex');

  let whtr: number | null = null;
  let whr: number | null = null;
  let whrHigh = false;
  if (waist !== null && hip !== null && height !== null && sex) {
    whtr = Math.round((waist / height) * 100) / 100;
    whr = Math.round((waist / hip) * 100) / 100;
    whrHigh = (sex === 'male' && whr >= 0.9) || (sex === 'female' && whr >= 0.85);
    firedRules.push({
      id: 'R-WHTR-CALC',
      instrument: 'nice-whtr-whr',
      points: Math.round(whtr * 100),
      band: '',
      category: 'central-adiposity',
      description: `Waist-to-Height Ratio = ${whtr} (NICE NG246 healthy < 0.50); WHO Waist-to-Hip Ratio = ${whr}.`
    });
  }
  return { whtr, whr, sex, whrHigh, firedRules, missingItems };
}

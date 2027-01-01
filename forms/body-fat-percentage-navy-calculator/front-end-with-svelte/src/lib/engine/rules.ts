import type { AssessmentData, FiredRule } from './types.js';

export function evaluateNavyBodyFat(data: Partial<AssessmentData>) {
  const d = data || {};
  const b = d.body || ({} as Partial<AssessmentData['body']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const sex = b.sex || '';
  const ht =
    typeof b.heightCm === 'number' && Number.isFinite(b.heightCm) && b.heightCm > 0
      ? b.heightCm
      : null;
  const neck =
    typeof b.neckCm === 'number' && Number.isFinite(b.neckCm) && b.neckCm > 0 ? b.neckCm : null;
  const waist =
    typeof b.waistCm === 'number' && Number.isFinite(b.waistCm) && b.waistCm > 0 ? b.waistCm : null;
  const hip =
    typeof b.hipCm === 'number' && Number.isFinite(b.hipCm) && b.hipCm > 0 ? b.hipCm : null;

  if (!sex) missingItems.push('Biological sex');
  if (ht === null) missingItems.push('Height (cm)');
  if (neck === null) missingItems.push('Neck circumference (cm)');
  if (waist === null) missingItems.push('Waist circumference (cm)');
  // Only the female equation uses the hip, so a man need not give it.
  const hipNeeded = sex !== 'male';
  if (hipNeeded && hip === null) missingItems.push('Hip circumference (cm)');

  let bfPct: number | null = null;
  if (sex && ht !== null && neck !== null && waist !== null && (!hipNeeded || hip !== null)) {
    const raw =
      sex === 'male'
        ? 495 /
            (1.0324 - 0.19077 * Math.log10(Math.max(1, waist - neck)) + 0.15456 * Math.log10(ht)) -
          450
        : 495 /
            (1.29579 -
              0.35004 * Math.log10(Math.max(1, waist + hip! - neck)) +
              0.221 * Math.log10(ht)) -
          450;
    bfPct = Math.max(2, Math.min(70, Math.round(raw * 10) / 10));
    firedRules.push({
      id: 'R-NAVY-BF',
      instrument: 'us-navy-body-fat',
      points: Math.round(bfPct),
      band: '',
      category: 'body-composition',
      description: `US Navy circumference estimated body fat = ${bfPct}% (${sex}; height ${ht} cm, neck ${neck} cm, waist ${waist} cm${hipNeeded ? `, hip ${hip} cm` : ''}).`
    });
  }
  return { bfPct, sex, firedRules, missingItems };
}

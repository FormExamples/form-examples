import type { AssessmentData, FiredRule } from './types.js';

function showAbpi(exact: number): number {
  const sides = (x: number) => [x < 0.5, x < 0.9, x > 1.3].join();
  let scale = 100;
  while (scale < 1e6 && sides(Math.round(exact * scale) / scale) !== sides(exact)) scale *= 10;
  return Math.round(exact * scale) / scale;
}

export function evaluateAbpi(data: Partial<AssessmentData>) {
  const d = data || {};
  const v = d.doppler || ({} as Partial<AssessmentData['doppler']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const brL =
    typeof v.leftBrachialMmHg === 'number' &&
    Number.isFinite(v.leftBrachialMmHg) &&
    v.leftBrachialMmHg > 0
      ? v.leftBrachialMmHg
      : null;
  const brR =
    typeof v.rightBrachialMmHg === 'number' &&
    Number.isFinite(v.rightBrachialMmHg) &&
    v.rightBrachialMmHg > 0
      ? v.rightBrachialMmHg
      : null;
  const ank =
    typeof v.highestAnkleMmHg === 'number' &&
    Number.isFinite(v.highestAnkleMmHg) &&
    v.highestAnkleMmHg >= 0
      ? v.highestAnkleMmHg
      : null;

  if (brL === null) missingItems.push('Left brachial systolic BP (mmHg)');
  if (brR === null) missingItems.push('Right brachial systolic BP (mmHg)');
  if (ank === null) missingItems.push('Highest ankle (DP or PT) systolic BP (mmHg)');

  let abpi: number | null = null;
  let abpiExact = null;
  if (brL !== null && brR !== null && ank !== null) {
    const maxBrachial = Math.max(brL, brR);
    // Thresholds are compared on abpiExact; abpi is for display and never crosses one.
    abpiExact = Number((ank / maxBrachial).toFixed(9));
    abpi = showAbpi(abpiExact);
    firedRules.push({
      id: 'R-ABPI-CALC',
      instrument: 'abpi-doppler',
      points: Math.round(abpi * 100),
      band: '',
      category: 'ankle-brachial-index',
      description: `ABPI = ${abpi} (highest ankle ${ank} / highest brachial ${maxBrachial} mmHg).`
    });
  }
  return { abpi, abpiExact, firedRules, missingItems };
}

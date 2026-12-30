export function evaluateAbpi(data) {
  const d = data || {};
  const v = d.doppler || ({});
  const firedRules = [];
  const missingItems = [];

  const brL = typeof v.leftBrachialMmHg === 'number' && Number.isFinite(v.leftBrachialMmHg) && v.leftBrachialMmHg > 0 ? v.leftBrachialMmHg : null;
  const brR = typeof v.rightBrachialMmHg === 'number' && Number.isFinite(v.rightBrachialMmHg) && v.rightBrachialMmHg > 0 ? v.rightBrachialMmHg : null;
  const ank = typeof v.highestAnkleMmHg === 'number' && Number.isFinite(v.highestAnkleMmHg) && v.highestAnkleMmHg >= 0 ? v.highestAnkleMmHg : null;

  if (brL === null) missingItems.push('Left brachial systolic BP (mmHg)');
  if (brR === null) missingItems.push('Right brachial systolic BP (mmHg)');
  if (ank === null) missingItems.push('Highest ankle (DP or PT) systolic BP (mmHg)');

  let abpi = null;
  if (brL !== null && brR !== null && ank !== null) {
    const maxBrachial = Math.max(brL, brR);
    abpi = Math.round((ank / maxBrachial) * 100) / 100;
    firedRules.push({
      id: 'R-ABPI-CALC',
      instrument: 'abpi-doppler',
      points: Math.round(abpi * 100),
      band: '',
      category: 'ankle-brachial-index',
      description: `ABPI = ${abpi} (highest ankle ${ank} / highest brachial ${maxBrachial} mmHg).`
    });
  }
  return { abpi, firedRules, missingItems };
}

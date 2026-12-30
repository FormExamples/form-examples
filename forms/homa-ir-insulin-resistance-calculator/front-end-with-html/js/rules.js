export function evaluateHomaIr(data) {
  const d = data || {};
  const m = d.metabolic || ({});
  const firedRules = [];
  const missingItems = [];

  const glu = typeof m.fastingGlucoseMmolL === 'number' && Number.isFinite(m.fastingGlucoseMmolL) && m.fastingGlucoseMmolL > 0 ? m.fastingGlucoseMmolL : null;
  const ins = typeof m.fastingInsulinMuL === 'number' && Number.isFinite(m.fastingInsulinMuL) && m.fastingInsulinMuL > 0 ? m.fastingInsulinMuL : null;
  const fasting = m.fastingConfirmed || '';

  if (glu === null) missingItems.push('Fasting plasma glucose (mmol/L)');
  if (ins === null) missingItems.push('Fasting serum insulin (µU/mL or mU/L)');
  if (!fasting) missingItems.push('>= 8-hour fasting state confirmation');

  let homaIr = null;
  if (glu !== null && ins !== null) {
    homaIr = Math.round(((glu * ins) / 22.5) * 100) / 100;
    firedRules.push({
      id: 'R-HOMA-IR',
      instrument: 'homa-ir',
      points: Math.round(homaIr * 10),
      band: '',
      category: 'insulin-resistance',
      description: `HOMA-IR = ${homaIr} (fasting glucose ${glu} mmol/L × fasting insulin ${ins} µU/mL ÷ 22.5).`
    });
  }
  return { homaIr, fastingConfirmed: fasting, firedRules, missingItems };
}

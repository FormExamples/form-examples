// Thresholds are compared on the unrounded value: the shown value gains decimals
// until it falls on the same side of each one.
function showPhenytoin(exact) {
  const sides = (x) => [x > 20, x < 10].join();
  let scale = 10;
  while (scale < 1e6 && sides(Math.round(exact * scale) / scale) !== sides(exact)) scale *= 10;
  return Math.round(exact * scale) / scale;
}

export function evaluatePhenytoin(data) {
  const d = data || {};
  const p = d.tdm || ({});
  const firedRules = [];
  const missingItems = [];

  const total = typeof p.measuredPhenytoinMgL === 'number' && Number.isFinite(p.measuredPhenytoinMgL) && p.measuredPhenytoinMgL > 0 ? p.measuredPhenytoinMgL : null;
  const albGL = typeof p.serumAlbuminGL === 'number' && Number.isFinite(p.serumAlbuminGL) && p.serumAlbuminGL > 0 ? p.serumAlbuminGL : null;
  const esrd = p.crclUnder10 || '';

  if (total === null) missingItems.push('Measured total phenytoin (mg/L)');
  if (albGL === null) missingItems.push('Serum albumin (g/L)');
  if (!esrd) missingItems.push('Severe renal failure (CrCl < 10 mL/min) status');

  let correctedMgL = null;
  if (total !== null && albGL !== null && esrd) {
    const albGDl = albGL / 10;
    const coeff = esrd === 'yes' ? 0.1 : 0.2;
    const denom = coeff * albGDl + 0.1;
    correctedMgL = showPhenytoin(Number((total / denom).toFixed(9)));
    firedRules.push({
      id: 'R-PHEN-WT',
      instrument: 'winter-tozer',
      points: Math.round(correctedMgL),
      band: '',
      category: 'corrected-phenytoin',
      description: `Winter-Tozer corrected phenytoin = ${correctedMgL} mg/L (measured ${total} mg/L, albumin ${albGL} g/L, CrCl < 10 coeff ${coeff}; therapeutic 10–20 mg/L).`
    });
  }
  return { correctedMgL, esrd, firedRules, missingItems };
}

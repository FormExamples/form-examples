export function evaluateHba1c(data) {
  const d = data || {};
  const h = d.glycaemia || ({});
  const firedRules = [];
  const missingItems = [];

  const ifcc = typeof h.hba1cIfccMmolMol === 'number' && Number.isFinite(h.hba1cIfccMmolMol) && h.hba1cIfccMmolMol > 0 ? h.hba1cIfccMmolMol : null;
  const rbc = h.alteredRbcTurnover || '';

  if (ifcc === null) missingItems.push('HbA1c (IFCC mmol/mol)');
  if (!rbc) missingItems.push('Altered RBC turnover / haemoglobinopathy status');

  let dcctPct = null;
  let eagMmolL = null;
  let eagMgDl = null;

  if (ifcc !== null) {
    dcctPct = Math.round((ifcc / 10.929 + 2.15) * 10) / 10;
    eagMgDl = Math.round(28.7 * dcctPct - 46.7);
    eagMmolL = Math.round((1.59 * dcctPct - 2.59) * 10) / 10;
    firedRules.push({
      id: 'R-A1C-ADAG',
      instrument: 'hba1c-eag',
      points: Math.round(ifcc),
      band: '',
      category: 'glycaemic-conversion',
      description: `IFCC ${ifcc} mmol/mol = DCCT ${dcctPct}% = ADAG eAG ${eagMmolL} mmol/L (${eagMgDl} mg/dL).`
    });
  }
  return { ifccMmolMol: ifcc, dcctPct, eagMmolL, eagMgDl, rbcTurnover: rbc, firedRules, missingItems };
}

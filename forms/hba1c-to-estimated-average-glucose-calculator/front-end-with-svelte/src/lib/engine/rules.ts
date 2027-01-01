import type { AssessmentData, FiredRule } from './types.js';

export function evaluateHba1c(data: Partial<AssessmentData>) {
  const d = data || {};
  const h = d.glycaemia || ({} as Partial<AssessmentData['glycaemia']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const ifcc =
    typeof h.hba1cIfccMmolMol === 'number' &&
    Number.isFinite(h.hba1cIfccMmolMol) &&
    h.hba1cIfccMmolMol > 0
      ? h.hba1cIfccMmolMol
      : null;
  const rbc = h.alteredRbcTurnover || '';

  if (ifcc === null) missingItems.push('HbA1c (IFCC mmol/mol)');
  if (!rbc) missingItems.push('Altered RBC turnover / haemoglobinopathy status');

  let dcctPct: number | null = null;
  let eagMmolL: number | null = null;
  let eagMgDl: number | null = null;

  if (ifcc !== null) {
    // Convert from the unrounded percentage; round only what is shown.
    const percent = ifcc / 10.929 + 2.15;
    dcctPct = Math.round(percent * 10) / 10;
    eagMgDl = Math.round(28.7 * percent - 46.7);
    eagMmolL = Math.round((1.59 * percent - 2.59) * 10) / 10;
    firedRules.push({
      id: 'R-A1C-ADAG',
      instrument: 'hba1c-eag',
      points: Math.round(ifcc),
      band: '',
      category: 'glycaemic-conversion',
      description: `IFCC ${ifcc} mmol/mol = DCCT ${dcctPct}% = ADAG eAG ${eagMmolL} mmol/L (${eagMgDl} mg/dL).`
    });
  }
  return {
    ifccMmolMol: ifcc,
    dcctPct,
    eagMmolL,
    eagMgDl,
    rbcTurnover: rbc,
    firedRules,
    missingItems
  };
}

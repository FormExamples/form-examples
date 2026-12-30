import type { AssessmentData, FiredRule } from './types.js';

export function evaluateMaddrey(data: Partial<AssessmentData>) {
  const d = data || {};
  const lab = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const pt =
    typeof lab.patientPtSec === 'number' &&
    Number.isFinite(lab.patientPtSec) &&
    lab.patientPtSec > 0
      ? lab.patientPtSec
      : null;
  const ptCtrl =
    typeof lab.controlPtSec === 'number' &&
    Number.isFinite(lab.controlPtSec) &&
    lab.controlPtSec > 0
      ? lab.controlPtSec
      : null;
  const biliUmol =
    typeof lab.bilirubinUmolL === 'number' &&
    Number.isFinite(lab.bilirubinUmolL) &&
    lab.bilirubinUmolL >= 0
      ? lab.bilirubinUmolL
      : null;
  const infectionScreened = lab.infectionScreened || '';

  if (pt === null) missingItems.push('Patient prothrombin time (seconds)');
  if (ptCtrl === null) missingItems.push('Laboratory control PT (seconds)');
  if (biliUmol === null) missingItems.push('Serum bilirubin (µmol/L)');
  if (!infectionScreened) missingItems.push('Active infection screen status');

  let mdf: number | null = null;
  if (pt !== null && ptCtrl !== null && biliUmol !== null) {
    const biliMgDl = biliUmol / 17.1;
    mdf = Math.round((4.6 * (pt - ptCtrl) + biliMgDl) * 10) / 10;
    firedRules.push({
      id: 'R-MDF-CALC',
      instrument: 'maddrey-mdf',
      points: Math.round(mdf),
      band: '',
      category: 'discriminant-function',
      description: `Maddrey mDF = ${mdf} (PT ${pt}s vs control ${ptCtrl}s; bilirubin ${biliUmol} µmol/L = ${biliMgDl.toFixed(1)} mg/dL).`
    });
  }
  return { mdf, infectionScreened, firedRules, missingItems };
}

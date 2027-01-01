import type { AssessmentData, FiredRule } from './types.js';

// Thresholds are compared on the unrounded value: the shown value gains decimals
// until it falls on the same side of each one.
function showDas28(exact: number): number {
  const sides = (x: number) => [x > 5.1, x > 3.2, x >= 2.6].join();
  let scale = 100;
  while (scale < 1e6 && sides(Math.round(exact * scale) / scale) !== sides(exact)) scale *= 10;
  return Math.round(exact * scale) / scale;
}

export function evaluateDas28(data: Partial<AssessmentData>) {
  const d = data || {};
  const ra = d.ra || ({} as Partial<AssessmentData['ra']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const tjc =
    typeof ra.tenderJointCount28 === 'number' &&
    Number.isFinite(ra.tenderJointCount28) &&
    ra.tenderJointCount28 >= 0
      ? ra.tenderJointCount28
      : null;
  const sjc =
    typeof ra.swollenJointCount28 === 'number' &&
    Number.isFinite(ra.swollenJointCount28) &&
    ra.swollenJointCount28 >= 0
      ? ra.swollenJointCount28
      : null;
  const esr =
    typeof ra.esrMmHr === 'number' && Number.isFinite(ra.esrMmHr) && ra.esrMmHr > 0
      ? ra.esrMmHr
      : null;
  const gh =
    typeof ra.patientGlobalVasMm === 'number' &&
    Number.isFinite(ra.patientGlobalVasMm) &&
    ra.patientGlobalVasMm >= 0
      ? ra.patientGlobalVasMm
      : null;

  if (tjc === null) missingItems.push('Tender joint count (0–28)');
  if (sjc === null) missingItems.push('Swollen joint count (0–28)');
  if (esr === null) missingItems.push('ESR (mm/hr, > 0)');
  if (gh === null) missingItems.push('Patient Global Health VAS (0–100 mm)');

  let das28: number | null = null;
  if (tjc !== null && sjc !== null && esr !== null && gh !== null) {
    const raw = 0.56 * Math.sqrt(tjc) + 0.28 * Math.sqrt(sjc) + 0.7 * Math.log(esr) + 0.014 * gh;
    das28 = showDas28(Number(raw.toFixed(9)));
    firedRules.push({
      id: 'R-DAS28-ESR',
      instrument: 'das28-esr',
      points: Math.round(das28 * 10),
      band: '',
      category: 'disease-activity',
      description: `DAS28-ESR = ${das28} (TJC28=${tjc}, SJC28=${sjc}, ESR=${esr} mm/hr, GH=${gh} mm).`
    });
  }
  return { das28, firedRules, missingItems };
}

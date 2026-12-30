import type { AssessmentData, FiredRule } from './types.js';

export function evaluateQtc(data: Partial<AssessmentData>) {
  const d = data || {};
  const ecg = d.ecg || ({} as Partial<AssessmentData['ecg']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const qt =
    typeof ecg.qtMs === 'number' && Number.isFinite(ecg.qtMs) && ecg.qtMs > 0 ? ecg.qtMs : null;
  const hr =
    typeof ecg.heartRateBpm === 'number' &&
    Number.isFinite(ecg.heartRateBpm) &&
    ecg.heartRateBpm > 0
      ? ecg.heartRateBpm
      : null;
  const sex = ecg.sex || '';
  const qtMeds = ecg.qtProlongingMeds || '';

  if (qt === null) missingItems.push('Measured QT interval (ms)');
  if (hr === null) missingItems.push('Heart rate (bpm)');
  if (!sex) missingItems.push('Patient sex (for QTc threshold)');
  if (!qtMeds) missingItems.push('QT-prolonging medication exposure');

  const upperLimit = sex === 'female' ? 460 : 450;
  let qtcFridericia: number | null = null;
  let qtcBazett: number | null = null;

  if (qt !== null && hr !== null) {
    const rr = 60 / hr;
    qtcFridericia = Math.round(qt / Math.cbrt(rr));
    qtcBazett = Math.round(qt / Math.sqrt(rr));
    firedRules.push({
      id: 'R-QTC-FRID',
      instrument: 'qtc-calculator',
      points: qtcFridericia,
      band: '',
      category: 'qtc-fridericia',
      description: `Fridericia QTc = ${qtcFridericia} ms (Bazett QTc = ${qtcBazett} ms; RR = ${rr.toFixed(2)} s).`
    });
  }
  return {
    qtcFridericia,
    qtcBazett,
    heartRate: hr,
    sex,
    qtMeds,
    upperLimit,
    firedRules,
    missingItems
  };
}

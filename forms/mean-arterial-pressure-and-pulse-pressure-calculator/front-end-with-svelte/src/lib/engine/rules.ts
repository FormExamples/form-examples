import type { AssessmentData, FiredRule } from './types.js';

export function evaluateHaemodynamics(data: Partial<AssessmentData>) {
  const d = data || {};
  const v = d.vitals || ({} as Partial<AssessmentData['vitals']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const sbp =
    typeof v.systolicBpMmHg === 'number' &&
    Number.isFinite(v.systolicBpMmHg) &&
    v.systolicBpMmHg > 0
      ? v.systolicBpMmHg
      : null;
  const dbp =
    typeof v.diastolicBpMmHg === 'number' &&
    Number.isFinite(v.diastolicBpMmHg) &&
    v.diastolicBpMmHg > 0
      ? v.diastolicBpMmHg
      : null;
  const hr =
    typeof v.heartRateBpm === 'number' && Number.isFinite(v.heartRateBpm) && v.heartRateBpm > 0
      ? v.heartRateBpm
      : null;

  if (sbp === null) missingItems.push('Systolic BP (mmHg)');
  if (dbp === null) missingItems.push('Diastolic BP (mmHg)');
  if (hr === null) missingItems.push('Heart rate (bpm)');

  let mapMmHg: number | null = null;
  let pulsePressure: number | null = null;
  let shockIndex: number | null = null;

  if (sbp !== null && dbp !== null) {
    mapMmHg = Math.round((sbp + 2 * dbp) / 3);
    pulsePressure = Math.round(sbp - dbp);
    firedRules.push({
      id: 'R-HD-MAP',
      instrument: 'map-shock-index',
      points: mapMmHg,
      band: '',
      category: 'perfusion',
      description: `Mean Arterial Pressure (MAP) = ${mapMmHg} mmHg; Pulse Pressure = ${pulsePressure} mmHg.`
    });
  }
  if (sbp !== null && hr !== null) {
    shockIndex = Math.round((hr / sbp) * 100) / 100;
    firedRules.push({
      id: 'R-HD-SI',
      instrument: 'map-shock-index',
      points: Math.round(shockIndex * 100),
      band: '',
      category: 'shock-index',
      description: `Shock Index (HR / SBP) = ${shockIndex} (normal 0.5–0.7; elevated >= 0.9).`
    });
  }
  return { mapMmHg, pulsePressure, shockIndex, firedRules, missingItems };
}

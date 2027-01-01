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

  // Diastolic at or above systolic is impossible: nothing is derived from the pair.
  const impossible = sbp !== null && dbp !== null && dbp >= sbp;
  let mapExact: number | null = null;
  let mapMmHg: number | null = null;
  let pulsePressure: number | null = null;
  let shockIndex: number | null = null;

  if (sbp !== null && dbp !== null && !impossible) {
    // Thresholds are compared on mapExact; mapMmHg is for display and never crosses one.
    mapExact = (sbp + 2 * dbp) / 3;
    mapMmHg = Math.round(mapExact);
    if (mapExact < 65 && mapMmHg >= 65) mapMmHg = 64;
    if (mapExact > 110 && mapMmHg <= 110) mapMmHg = 111;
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
  const hypotension = sbp !== null && sbp < 90;
  const severeHypertension = (sbp !== null && sbp >= 180) || (dbp !== null && dbp >= 120);
  const narrowPulse = pulsePressure !== null && sbp !== null && pulsePressure < 0.25 * sbp;
  return {
    mapExact,
    mapMmHg,
    pulsePressure,
    shockIndex,
    impossible,
    hypotension,
    severeHypertension,
    narrowPulse,
    sbp,
    dbp,
    firedRules,
    missingItems
  };
}

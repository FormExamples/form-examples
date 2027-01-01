import type { AssessmentData, FiredRule } from './types.js';

// Thresholds are compared on the unrounded QTc. For display, round to whole
// milliseconds, but never across a threshold (499.6 is shown as 499, not 500).
function shownMs(x: number): number {
  let r = Math.round(x);
  if ([450, 460, 500].some((limit) => x < limit && r >= limit)) r = Math.floor(x);
  if ([320, 360].some((limit) => x > limit && r <= limit)) r = Math.ceil(x);
  return r;
}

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
  const sex = ecg.sex === 'male' || ecg.sex === 'female' ? ecg.sex : '';
  const qtMeds = ecg.qtProlongingMeds || '';

  if (qt === null) missingItems.push('Measured QT interval (ms)');
  if (hr === null) missingItems.push('Heart rate (bpm)');
  if (!sex) missingItems.push('Patient sex (for QTc threshold)');
  if (!qtMeds) missingItems.push('QT-prolonging medication exposure');

  // With no sex recorded, only 460 ms or more is prolonged for either sex.
  const upperLimit = sex === 'male' ? 450 : 460;
  let qtcFridericia: number | null = null;
  let qtcBazett: number | null = null;
  let qtcRaw: number | null = null;

  if (qt !== null && hr !== null) {
    const rr = 60 / hr;
    qtcRaw = qt / Math.cbrt(rr);
    qtcFridericia = shownMs(qtcRaw);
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
    qtcRaw,
    heartRate: hr,
    sex,
    qtMeds,
    upperLimit,
    firedRules,
    missingItems
  };
}

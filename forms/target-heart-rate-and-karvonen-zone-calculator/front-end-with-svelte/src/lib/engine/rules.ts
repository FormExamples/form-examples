import type { AssessmentData, FiredRule } from './types.js';

export function evaluateKarvonen(data: Partial<AssessmentData>) {
  const d = data || {};
  const c = d.cardio || ({} as Partial<AssessmentData['cardio']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const age =
    typeof c.ageYears === 'number' && Number.isFinite(c.ageYears) && c.ageYears > 0
      ? c.ageYears
      : null;
  const rhr =
    typeof c.restingHeartRateBpm === 'number' &&
    Number.isFinite(c.restingHeartRateBpm) &&
    c.restingHeartRateBpm > 0
      ? c.restingHeartRateBpm
      : null;
  const pct =
    typeof c.targetIntensityPct === 'number' &&
    Number.isFinite(c.targetIntensityPct) &&
    c.targetIntensityPct > 0
      ? c.targetIntensityPct
      : null;
  const betaBlocker = c.onBetaBlocker || '';

  if (age === null) missingItems.push('Age (years)');
  if (rhr === null) missingItems.push('Resting heart rate (bpm)');
  if (pct === null) missingItems.push('Target exercise intensity (% HRR)');
  if (!betaBlocker) missingItems.push('Beta-blocker / rate-limiting drug status');

  let maxHr: number | null = null;
  let hrr: number | null = null;
  let targetHr: number | null = null;
  let contradiction = '';

  if (age !== null && rhr !== null && rhr >= 208 - 0.7 * age) {
    maxHr = Math.round(208 - 0.7 * age);
    contradiction = `Resting heart rate ${rhr} bpm is at or above the age-predicted maximum of ${maxHr} bpm`;
  } else if (pct !== null && pct > 100) {
    contradiction = `Target intensity ${pct}% is more than 100% of heart rate reserve`;
  } else if (age !== null && rhr !== null && pct !== null) {
    maxHr = Math.round(208 - 0.7 * age);
    hrr = maxHr - rhr;
    targetHr = Math.round(rhr + hrr * (pct / 100));
    firedRules.push({
      id: 'R-KARV-CALC',
      instrument: 'karvonen-tanaka',
      points: targetHr,
      band: '',
      category: 'target-heart-rate',
      description: `Tanaka Max HR = ${maxHr} bpm; HR Reserve = ${hrr} bpm; Karvonen target HR at ${pct}% = ${targetHr} bpm.`
    });
  }
  return {
    targetHr,
    maxHr,
    hrr,
    restingHr: rhr,
    betaBlocker,
    intensityPct: pct,
    contradiction,
    firedRules,
    missingItems
  };
}

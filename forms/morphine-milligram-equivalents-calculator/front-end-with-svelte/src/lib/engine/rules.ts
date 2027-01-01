import type { AssessmentData, FiredRule } from './types.js';

const FACTORS: Record<string, { mult: number; label: string }> = {
  'morphine-oral': { mult: 1.0, label: 'Oral morphine (×1.0)' },
  'oxycodone-oral': { mult: 1.5, label: 'Oral oxycodone (×1.5)' },
  'hydromorphone-oral': { mult: 5.0, label: 'Oral hydromorphone (×5.0)' },
  'tramadol-oral': { mult: 0.2, label: 'Oral tramadol (×0.2)' },
  'codeine-oral': { mult: 0.15, label: 'Oral codeine (×0.15)' },
  'fentanyl-patch-mcg-hr': { mult: 2.4, label: 'Transdermal fentanyl mcg/hr (×2.4)' }
};

/** One decimal place for display only; never shows a value on the other side of a threshold. */
export function displayMme(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  for (const limit of [50, 90]) {
    if (value < limit && rounded >= limit) return limit - 0.1;
  }
  return rounded;
}

export function evaluateMme(data: Partial<AssessmentData>) {
  const d = data || {};
  const o = d.opioid || ({} as Partial<AssessmentData['opioid']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const agent = o.opioidAgent || '';
  const dailyDose =
    typeof o.dailyDoseAmount === 'number' &&
    Number.isFinite(o.dailyDoseAmount) &&
    o.dailyDoseAmount >= 0
      ? o.dailyDoseAmount
      : null;
  const benzo = o.concurrentBenzodiazepine || '';

  if (!agent || !(agent in FACTORS)) missingItems.push('Primary opioid agent');
  if (dailyDose === null)
    missingItems.push('Total 24-hour dose (mg/day or mcg/hr for fentanyl patch)');
  if (!benzo) missingItems.push('Concurrent benzodiazepine/gabapentinoid status');

  let totalMme: number | null = null;
  if (agent && agent in FACTORS && dailyDose !== null) {
    const meta = FACTORS[agent];
    // Kept unrounded for the thresholds; toPrecision only removes floating-point noise.
    totalMme = Number((dailyDose * meta.mult).toPrecision(12));
    const shown = displayMme(totalMme);
    firedRules.push({
      id: 'R-MME-CALC',
      instrument: 'cdc-mme',
      points: Math.floor(totalMme),
      band: '',
      category: 'opioid-equivalence',
      description: `Oral MME/day = ${shown} mg/day (${dailyDose} × ${meta.label}).`
    });
  }
  return { totalMme, benzo, firedRules, missingItems };
}

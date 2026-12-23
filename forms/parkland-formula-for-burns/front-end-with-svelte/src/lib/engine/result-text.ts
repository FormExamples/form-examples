import type { AgeBand, GradingResult, PlanStatus } from './types';
import { resuscitationThreshold } from './parkland-rules';

/** Plan-status label for display. */
export function statusLabel(status: PlanStatus): string {
  switch (status) {
    case 'planned':
      return 'Resuscitation planned';
    case 'overdue':
      return 'First phase overdue';
    default:
      return 'Incomplete';
  }
}

/** Format a millilitre volume, or "Incomplete" when withheld. */
export function formatVolume(n: number | null): string {
  return n === null || n === undefined ? 'Incomplete' : `${Math.round(n)} mL`;
}

/** Format a millilitre-per-hour rate (one decimal), or "Incomplete" when withheld. */
export function formatRate(n: number | null): string {
  return n === null || n === undefined ? 'Incomplete' : `${Math.round(n * 10) / 10} mL/h`;
}

/** Format an hours value, or "Incomplete" when withheld. */
export function formatHours(n: number | null): string {
  return n === null || n === undefined ? 'Incomplete' : `${Math.round(n * 10) / 10} h`;
}

/** The first-phase rate, or why there is none. */
export function firstRateText(r: Pick<GradingResult, 'first8hRateMlPerHour' | 'status'>): string {
  return r.status === 'overdue'
    ? 'Overdue — the first 8 h have passed'
    : formatRate(r.first8hRateMlPerHour);
}

/** The urine-output target per kilogram for the age band. */
export function urineFactorText(ageBand: AgeBand): string {
  switch (ageBand) {
    case 'adult':
      return '0.5–1.0 mL/kg/h';
    case 'child':
      return '1.0 mL/kg/h';
    default:
      return '0.5–1.0 mL/kg/h for an adult or 1.0 mL/kg/h for a child';
  }
}

/** The urine-output target in mL/h. */
export function urineTargetText(
  r: Pick<GradingResult, 'targetUrineOutputLowMlPerHour' | 'targetUrineOutputHighMlPerHour'>,
  ageBand: AgeBand
): string {
  const low = r.targetUrineOutputLowMlPerHour;
  const high = r.targetUrineOutputHighMlPerHour;
  if (low === null || high === null) return 'Incomplete';
  const lowest = Math.round(low * 10) / 10;
  const range = low === high ? `${lowest}` : `${lowest}–${Math.round(high * 10) / 10}`;
  return `${range} mL/h (${urineFactorText(ageBand)})`;
}

/** Recommended action for the plan. */
export function guidanceText(
  r: Omit<GradingResult, 'firedRules' | 'flaggedIssues' | 'timestamp'>,
  tbsaPercent: number | null,
  ageBand: AgeBand
): string {
  if (r.total24hVolumeMl === null) {
    return 'Body weight and %TBSA are both needed to compute the resuscitation volume. Record the missing input and re-calculate.';
  }
  if (tbsaPercent !== null && tbsaPercent < resuscitationThreshold(ageBand)) {
    return 'The burn is below the size at which formal intravenous resuscitation usually starts. The figures are the arithmetic of the formula, not advice to give this fluid. Seek specialist burns advice.';
  }
  const titrate = `This is a starting estimate only: titrate to a urine output of ${urineFactorText(ageBand)} and adjust.`;
  if (r.status === 'incomplete') {
    return `The first-phase rate is withheld. It needs the time of injury and the time of assessment, in that order, to find how much of the first 8 hours is left. Do not assume that all 8 hours remain. ${titrate}`;
  }
  if (r.status === 'overdue') {
    return `The first-8-h window from injury has passed. Give the outstanding first-phase volume as a priority (${formatVolume(r.first8hVolumeMl)}, less any fluid already given), then continue the second phase at ${formatRate(r.next16hRateMlPerHour)} and re-plan against the 24 h total. ${titrate}`;
  }
  return `Start crystalloid (Hartmann's solution) at ${formatRate(r.first8hRateMlPerHour)} to deliver ${formatVolume(r.first8hVolumeMl)}, less any fluid already given, within the rest of the first 8 h from injury, then ${formatRate(r.next16hRateMlPerHour)} to deliver ${formatVolume(r.next16hVolumeMl)} over the next 16 h. ${titrate}`;
}

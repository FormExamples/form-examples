import type { FitnessBand } from './types.js';

const BAND_ORDER: FitnessBand[] = ['fit', 'fit-with-conditions', 'requires-review', 'unfit-to-fly'];

export function bandRank(band: FitnessBand): number {
  return BAND_ORDER.indexOf(band);
}

export function maxBand(a: FitnessBand, b: FitnessBand): FitnessBand {
  return bandRank(a) >= bandRank(b) ? a : b;
}

/** Whole days from one ISO date to another; null when either is missing or invalid. */
export function daysBetween(isoDate: string | null, referenceIso: string): number | null {
  if (!isoDate) return null;
  const a = Date.parse(isoDate + 'T00:00:00Z');
  const b = Date.parse(referenceIso + 'T00:00:00Z');
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysIso(isoDate: string | null, days: number): string {
  if (!isoDate) return '';
  const t = Date.parse(isoDate + 'T00:00:00Z');
  if (Number.isNaN(t)) return '';
  return new Date(t + days * 86400000).toISOString().slice(0, 10);
}

export function deskRecommendationFor(band: FitnessBand | ''): string {
  switch (band) {
    case 'fit':
      return 'Proceed; no medical clearance needed beyond this form.';
    case 'fit-with-conditions':
      return 'Clear with documented conditions (oxygen flow rate, seat allocation, escort).';
    case 'requires-review':
      return 'Submit to airline medical desk; senior physician review required.';
    case 'unfit-to-fly':
      return 'Do not fly until reassessed by the treating physician and the airline medical desk.';
    default:
      return 'Complete the form; fitness to fly cannot be decided from these answers.';
  }
}

/** Human-readable label for a fitness-to-fly band. */
export function fitnessBandLabel(band: FitnessBand | ''): string {
  switch (band) {
    case 'fit':
      return 'Fit to fly';
    case 'fit-with-conditions':
      return 'Fit with conditions';
    case 'requires-review':
      return 'Requires airline-medical-desk review';
    case 'unfit-to-fly':
      return 'Unfit to fly';
    default:
      return 'Incomplete';
  }
}

/** The band as shown on the page: a provisional band is only the least it can be. */
export function fitnessBandText(band: FitnessBand | '', provisional: boolean): string {
  const label = fitnessBandLabel(band);
  return provisional ? `At least: ${label}` : label;
}

/** Lily-token colour triple for a fitness-to-fly band. */
export function fitnessBandColor(band: FitnessBand | ''): string {
  switch (band) {
    case 'fit':
      return 'bg-success text-success-content border-success';
    case 'fit-with-conditions':
      return 'bg-info text-info-content border-info';
    case 'requires-review':
      return 'bg-warning text-warning-content border-warning';
    case 'unfit-to-fly':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Lily-token colour triple for a safety-flag priority. */
export function priorityColor(priority: 'low' | 'medium' | 'high'): string {
  switch (priority) {
    case 'high':
      return 'bg-error text-error-content border-error';
    case 'medium':
      return 'bg-warning text-warning-content border-warning';
    case 'low':
      return 'bg-base-300 text-base-content border-base-300';
  }
}

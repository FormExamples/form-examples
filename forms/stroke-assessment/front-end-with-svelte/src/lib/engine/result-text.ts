import type { GradingResult, SymptomOnset } from './types';

/**
 * NIHSS score category label.
 *   0     = No stroke symptoms
 *   1-4   = Minor stroke
 *   5-15  = Moderate stroke
 *   16-20 = Moderate to severe stroke
 *   21-42 = Severe stroke
 */
export function nihssCategory(score: number): string {
  if (score === 0) return 'No stroke symptoms';
  if (score <= 4) return 'Minor stroke';
  if (score <= 15) return 'Moderate stroke';
  if (score <= 20) return 'Moderate to severe stroke';
  return 'Severe stroke';
}

/** The total out of 42; "Incomplete" when withheld, a minimum when items are missing. */
export function nihssScoreText(r: Pick<GradingResult, 'nihssScore' | 'complete'>): string {
  if (r.nihssScore === null) return 'Incomplete';
  return `${r.complete ? '' : 'at least '}${r.nihssScore}/42`;
}

/** The severity category; "Incomplete" when withheld, a minimum when items are missing. */
export function nihssCategoryText(r: Pick<GradingResult, 'nihssCategory' | 'complete'>): string {
  if (r.nihssCategory === '') return 'Severity incomplete';
  return r.complete ? r.nihssCategory : `At least ${r.nihssCategory.toLowerCase()}`;
}

/** Hours since a recorded time; null when it is blank, unreadable or in the future. */
export function hoursFromOnset(time: string): number | null {
  if (!time) return null;
  const hours = (Date.now() - new Date(time).getTime()) / (1000 * 60 * 60);
  return hours >= 0 ? hours : null;
}

/** Hours since onset and since last known well, for the report. */
export function timesText(onset: SymptomOnset): string {
  const text = (time: string) => {
    const hours = hoursFromOnset(time);
    return hours === null ? 'not recorded' : `${hours.toFixed(1)} hours ago`;
  };
  return `Onset: ${text(onset.onsetTime)}. Last known well: ${text(onset.lastKnownWell)}.`;
}

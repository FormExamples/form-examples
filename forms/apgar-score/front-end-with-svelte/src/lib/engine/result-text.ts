import type { Band, GradedTimepoint, GradingResult } from './types';

/** Band label for display; "Incomplete" when withheld. */
export function bandLabel(band: Band | ''): string {
  switch (band) {
    case 'reassuring':
      return 'Reassuring (7-10)';
    case 'moderately-low':
      return 'Moderately low (4-6)';
    case 'low':
      return 'Low (0-3)';
    default:
      return 'Incomplete';
  }
}

/** A timepoint's total; "at most" when signs are missing but it is already low. */
export function timepointTotalText(g: GradedTimepoint): string {
  if (!g.scored) return 'Not scored';
  if (g.total !== null) return `${g.total} of 10`;
  return g.band === '' ? 'Incomplete' : `at most ${g.maxTotal} of 10`;
}

/** A timepoint's band; "or lower" when signs are missing. */
export function timepointBandText(g: GradedTimepoint): string {
  const lower = g.total === null && g.band === 'moderately-low' ? ' or lower' : '';
  return `${bandLabel(g.band)}${lower}`;
}

/** The lowest total across the timepoints. */
export function lowestText(r: Pick<GradingResult, 'lowestTotal' | 'complete'>): string {
  if (r.lowestTotal === null) return 'Incomplete';
  return `${r.complete ? '' : 'at most '}${r.lowestTotal} of 10`;
}

/** Recommended action for the lowest band. */
export function guidanceText(band: Band | ''): string {
  switch (band) {
    case 'low':
      return 'A timepoint total of 3 or below indicates a severely depressed newborn. Commence active resuscitation per the newborn-life-support algorithm and obtain senior / neonatal support immediately.';
    case 'moderately-low':
      return 'A moderately low total (4-6) prompts support and stimulation (drying, warmth, airway positioning, tactile stimulation, oxygen as indicated). Continue to reassess.';
    case 'reassuring':
      return 'Totals in the reassuring range (7-10) indicate the newborn has adapted well. Continue routine care and observation; re-score if the condition changes.';
    default:
      return 'Not every sign has been recorded, so the score is not complete. Do not read this as reassuring. Resuscitation must not wait for the score.';
  }
}

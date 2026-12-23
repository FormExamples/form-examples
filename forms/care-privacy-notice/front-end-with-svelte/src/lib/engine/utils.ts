import type { CompletenessStatus } from './types.js';

/** The status as shown. */
export function statusLabel(status: CompletenessStatus): string {
  return status === 'complete' ? 'Complete' : 'Incomplete';
}

/** Colour class (Lily tokens) for a status banner. */
export function statusColor(status: CompletenessStatus): string {
  return status === 'complete'
    ? 'bg-success text-success-content border-success'
    : 'bg-warning text-warning-content border-warning';
}

/** How much of the record is filled in. */
export function completenessLabel(percent: number): string {
  return `${percent}% of the required answers given`;
}

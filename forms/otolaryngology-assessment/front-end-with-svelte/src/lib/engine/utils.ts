import type { GradingResult, SeverityLevel } from './types';

/** Calculate age (whole years) from a date-of-birth string. */
export function calculateAge(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/** SNOT-22 severity band full label. */
export function severityLabel(level: SeverityLevel): string {
  switch (level) {
    case 'severe':
      return 'Severe — significant impact';
    case 'moderate':
      return 'Moderate — targeted management advised';
    case 'mild':
      return 'Mild — some impact';
    case 'normal':
      return 'Normal range — as in adults without sinonasal disease';
    default:
      return '';
  }
}

/** The total as shown to the reader: final, "at least", or incomplete. */
export function scoreText(
  result: Pick<GradingResult, 'totalScore' | 'partialScore' | 'provisional'>
): string {
  if (result.totalScore !== null) return `${result.totalScore} / 110`;
  return result.provisional ? `At least ${result.partialScore} / 110` : 'Incomplete';
}

/** The band as shown to the reader. A withheld band is never blank. */
export function severityText(result: Pick<GradingResult, 'severityLevel' | 'provisional'>): string {
  if (result.severityLevel === '') return 'Severity withheld until every item is answered';
  const label = severityLabel(result.severityLevel);
  return result.provisional ? `${label} (provisional: at least this band)` : label;
}

/** SNOT-22 severity band short label (dashboard / badge). */
export function severityShortLabel(level: SeverityLevel): string {
  switch (level) {
    case 'severe':
      return 'Severe';
    case 'moderate':
      return 'Moderate';
    case 'mild':
      return 'Mild';
    case 'normal':
      return 'Normal range';
    default:
      return 'Incomplete';
  }
}

/** Lily token colour triple for a SNOT-22 severity band. */
export function severityColor(level: SeverityLevel): string {
  switch (level) {
    case 'severe':
      return 'bg-error text-error-content border-error';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'mild':
    case 'normal':
      return 'bg-success text-success-content border-success';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Lily token colour triple for a flag priority. */
export function priorityColor(priority: 'critical' | 'high' | 'medium' | 'low'): string {
  switch (priority) {
    case 'critical':
      return 'bg-error text-error-content border-error';
    case 'high':
      return 'bg-warning text-warning-content border-warning';
    case 'medium':
      return 'bg-info text-info-content border-info';
    case 'low':
      return 'bg-base-300 text-base-content border-base-300';
  }
}

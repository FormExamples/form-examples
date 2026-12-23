import type { GradingResult, Severity } from './types';

/** Classify a CMAI total (29-203) into a severity band. */
export function severityFromCMAI(cmai: number): Severity {
  if (cmai > 120) return 'critical';
  if (cmai >= 76) return 'severe';
  if (cmai >= 46) return 'moderate';
  return 'mild';
}

/** Friendly label for a Severity band. */
export function severityLabel(s: Severity): string {
  switch (s) {
    case 'mild':
      return 'Mild';
    case 'moderate':
      return 'Moderate';
    case 'severe':
      return 'Severe';
    case 'critical':
      return 'Critical';
    default:
      return '';
  }
}

/** What the CMAI band means, as shown to the reader. */
export function severityDescription(s: Severity): string {
  if (s === '') return 'Not every CMAI item is rated, so no band is given.';
  const range = { mild: '29-45', moderate: '46-75', severe: '76-120', critical: 'above 120' }[s];
  return `CMAI ${range}. The bands are this form's own grouping, not a published severity scale.`;
}

/** The band as shown to the reader. */
export function severityText(s: Severity, provisional: boolean): string {
  if (s === '') return 'Incomplete';
  return provisional ? `At least: ${severityLabel(s)}` : severityLabel(s);
}

/** The CMAI total as shown to the reader. */
export function cmaiText(
  result: Pick<GradingResult, 'cmaiScore' | 'cmaiLowestTotal' | 'provisional'>
): string {
  if (result.cmaiScore !== null) return `CMAI ${result.cmaiScore} / 203`;
  return result.provisional ? `CMAI at least ${result.cmaiLowestTotal} / 203` : 'CMAI: no total';
}

/** The NPI total as shown to the reader. */
export function npiText(npiScore: number | null): string {
  return npiScore === null ? 'NPI: no total' : `NPI ${npiScore} / 144`;
}

/** Lily-token colour triple for a severity badge / banner. */
export function severityColor(s: Severity): string {
  switch (s) {
    case 'mild':
      return 'bg-success text-success-content border-success';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'severe':
      return 'bg-warning text-warning-content border-warning';
    case 'critical':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-200 text-base-content border-base-300';
  }
}

/** Calculate age (years) from a date-of-birth string. */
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

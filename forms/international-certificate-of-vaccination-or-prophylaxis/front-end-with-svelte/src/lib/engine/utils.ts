import type { Disease, Severity, ValidityStatus } from './types';

/** Human-readable label for a disease code. */
export function diseaseLabel(disease: Disease | string): string {
  switch (disease) {
    case 'yellow-fever':
      return 'Yellow fever';
    case 'polio':
      return 'Polio';
    case 'smallpox':
      return 'Smallpox';
    case 'cholera':
      return 'Cholera';
    case 'meningococcal':
      return 'Meningococcal';
    case 'covid-19':
      return 'COVID-19';
    case 'other':
      return 'Other';
    default:
      return '—';
  }
}

/** Human-readable label for the overall certificate validity. */
export function validityStatusLabel(status: ValidityStatus): string {
  switch (status) {
    case 'valid':
      return 'Valid';
    case 'invalid':
      return 'Invalid';
    default:
      return 'Incomplete';
  }
}

/** Lily-token colour triple for the overall certificate validity. */
export function validityStatusColor(status: ValidityStatus): string {
  switch (status) {
    case 'valid':
      return 'bg-success text-success-content border-success';
    case 'invalid':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-warning text-warning-content border-warning';
  }
}

/** Human-readable label for a fired-rule severity. */
export function severityLabel(severity: Severity): string {
  switch (severity) {
    case 'error':
      return 'Error';
    case 'warning':
      return 'Warning';
  }
}

/** Lily-token colour triple for a fired-rule severity. */
export function severityColor(severity: Severity): string {
  switch (severity) {
    case 'error':
      return 'bg-error text-error-content border-error';
    case 'warning':
      return 'bg-warning text-warning-content border-warning';
  }
}

/** The validity period in words; an unknown end is never shown as lifetime. */
export function validityPeriodLabel(validFrom: string, validUntil: string): string {
  return `${validFrom || 'not recorded'} to ${validUntil || 'not recorded'}`;
}

/** Calculate age in whole years from a date-of-birth string. */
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

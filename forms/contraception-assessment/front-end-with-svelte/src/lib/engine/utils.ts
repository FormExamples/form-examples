import type { UKMECCategory, UKMECEvaluation, UKMECStatus } from './types';

/** Calculate age from date of birth string. */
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

/** Whole days since a date, or null when it is blank or not a date. */
export function daysSince(date: string): number | null {
  if (!date) return null;
  const then = new Date(date).getTime();
  return isNaN(then) ? null : Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
}

/**
 * UKMEC category label.
 *   1 = No restriction (method can be used in any circumstances)
 *   2 = Advantages outweigh risks (method can generally be used)
 *   3 = Risks outweigh advantages (method not usually recommended)
 *   4 = Unacceptable health risk (method should not be used)
 */
export function ukmecCategory(category: UKMECCategory): string {
  switch (category) {
    case 1:
      return 'No restriction';
    case 2:
      return 'Advantages outweigh risks';
    case 3:
      return 'Risks outweigh advantages';
    case 4:
      return 'Unacceptable health risk';
  }
}

/** Short label for a method or overall result: "UKMEC 3", "At least UKMEC 3" or "Incomplete". */
export function ukmecShortLabel(category: UKMECCategory | null, status: UKMECStatus): string {
  if (status === 'not-covered') return 'Not covered by UKMEC';
  if (category === null) return 'Incomplete';
  return status === 'at-least' ? `At least UKMEC ${category}` : `UKMEC ${category}`;
}

/** Status of the overall result, for the same labels. */
export function overallStatus(result: UKMECEvaluation): UKMECStatus {
  if (result.overallHighestCategory === null) return 'incomplete';
  return result.provisional ? 'at-least' : 'final';
}

/** UKMEC category label for display. */
export function ukmecLabel(category: UKMECCategory | null, status: UKMECStatus): string {
  const label = ukmecShortLabel(category, status);
  return category === null ? label : `${label} - ${ukmecCategory(category)}`;
}

/** UKMEC category colour class. */
export function ukmecColor(category: UKMECCategory | null): string {
  switch (category) {
    case 1:
      return 'bg-success text-success-content border-success';
    case 2:
      return 'bg-info text-info-content border-info';
    case 3:
      return 'bg-warning text-warning-content border-warning';
    case 4:
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-200 text-base-content border-base-300';
  }
}

/** Calculate BMI from weight (kg) and height (m). */
export function bmiCalculation(weightKg: number, heightM: number): number | null {
  if (!weightKg || !heightM || heightM <= 0) return null;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

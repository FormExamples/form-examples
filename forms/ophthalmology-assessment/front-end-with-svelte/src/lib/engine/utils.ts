import type { VAGrade } from './types';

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

/** Visual Acuity grade label. */
export function vaGradeLabel(grade: VAGrade): string {
  switch (grade) {
    case 'normal':
      // No Snellen range here: a finding other than acuity can set the grade.
      return 'Normal';
    case 'mild':
      return 'Mild Impairment';
    case 'moderate':
      return 'Moderate Impairment';
    case 'severe':
      return 'Severe Impairment';
    case 'blindness':
      return 'Blindness';
    default:
      return 'Incomplete';
  }
}

/** Grade for display; "At least" while an unanswered finding could make it worse. */
export function vaGradeDisplay(result: { vaGrade: VAGrade; provisional: boolean }): string {
  return `${result.provisional ? 'At least ' : ''}${vaGradeLabel(result.vaGrade)}`;
}

/** Short Visual Acuity grade label (dashboard column). */
export function vaGradeShortLabel(grade: VAGrade): string {
  switch (grade) {
    case 'normal':
      return 'Normal';
    case 'mild':
      return 'Mild';
    case 'moderate':
      return 'Moderate';
    case 'severe':
      return 'Severe';
    case 'blindness':
      return 'Blindness';
    default:
      return 'Incomplete';
  }
}

/** Visual Acuity grade colour class (Lily design tokens). */
export function vaGradeColor(grade: VAGrade): string {
  switch (grade) {
    case 'normal':
      return 'bg-success text-success-content border-success';
    case 'mild':
      return 'bg-warning text-warning-content border-warning';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'severe':
      return 'bg-error text-error-content border-error';
    case 'blindness':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Low-vision abbreviations: counts fingers, hand movements, light perception, none. */
const LOW_VISION = /^(CF|HM|LP|PL|NLP|NPL)\b/i;

/**
 * Convert a Snellen fraction string (e.g. '6/6', '6/12', '6/60') to a
 * decimal acuity value. A low-vision abbreviation reads as 0.01, which is below
 * 1/60 and so grades as blindness. Returns null if the string cannot be parsed.
 */
export function snellenToDecimal(snellen: string): number | null {
  if (!snellen) return null;
  if (LOW_VISION.test(snellen.trim())) return 0.01;
  const cleaned = snellen.trim().replace(/\s+/g, '');
  const parts = cleaned.split('/');
  if (parts.length !== 2) return null;
  const numerator = parseFloat(parts[0]);
  const denominator = parseFloat(parts[1]);
  if (isNaN(numerator) || isNaN(denominator) || denominator === 0) return null;
  return numerator / denominator;
}

/**
 * Convert a 20-foot Snellen value to a 6-metre Snellen value.
 * E.g. '20/20' -> '6/6', '20/40' -> '6/12'.
 */
export function snellen20To6(snellen20: string): string {
  if (!snellen20) return '';
  const parts = snellen20.trim().split('/');
  if (parts.length !== 2) return snellen20;
  const numerator = parseFloat(parts[0]);
  const denominator = parseFloat(parts[1]);
  if (isNaN(numerator) || isNaN(denominator)) return snellen20;
  const num6 = Math.round((numerator / 20) * 6);
  const denom6 = Math.round((denominator / 20) * 6);
  return `${num6}/${denom6}`;
}

/**
 * Get the VA grade from a Snellen 6-metre fraction.
 * Uses best corrected VA for grading.
 */
export function snellenToVAGrade(snellen: string): VAGrade | null {
  const decimal = snellenToDecimal(snellen);
  if (decimal === null) return null;
  if (decimal >= 0.95) return 'normal'; // 6/6 or better
  if (decimal >= 0.45) return 'mild'; // 6/12 (0.5) range
  if (decimal >= 0.095) return 'moderate'; // 6/18 (0.33) to 6/60 (0.1)
  if (decimal >= 0.045) return 'severe'; // 6/60 to 3/60 (0.05)
  return 'blindness'; // worse than 3/60
}

/** IOP status label based on mmHg value. */
export function iopStatusLabel(iop: number | null): string {
  if (iop === null) return 'Not measured';
  if (iop <= 21) return 'Normal';
  if (iop <= 30) return 'Raised';
  return 'Significantly raised';
}

/** IOP status colour class (Lily design tokens). */
export function iopStatusColor(iop: number | null): string {
  if (iop === null) return 'text-base-content/60';
  if (iop <= 21) return 'text-success';
  if (iop <= 30) return 'text-warning';
  return 'text-error';
}

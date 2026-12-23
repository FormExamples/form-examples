export { nihssCategoryText, nihssScoreText, timesText } from './result-text';
import { nihssCategory } from './result-text';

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

/** NIHSS score label for display. */
export function nihssScoreLabel(score: number): string {
  return `NIHSS ${score}/42 - ${nihssCategory(score)}`;
}

/** NIHSS score colour class (Lily design tokens). */
export function nihssScoreColor(score: number | null): string {
  if (score === null) return 'bg-base-300 text-base-content border-base-300';
  if (score === 0) return 'bg-success text-success-content border-success';
  if (score <= 4) return 'bg-info text-info-content border-info';
  if (score <= 15) return 'bg-warning text-warning-content border-warning';
  if (score <= 20) return 'bg-warning text-warning-content border-warning';
  return 'bg-error text-error-content border-error';
}

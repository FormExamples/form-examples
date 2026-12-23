import type { CutOffCategory } from './types';

/** Lily-token colour triple for the cut-off result; plain when withheld. */
export function categoryColor(category: CutOffCategory): string {
  switch (category) {
    case 'Below cut-off':
      return 'bg-success text-success-content border-success';
    case 'At or above cut-off':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-200 text-base-content border-base-300';
  }
}

/** Clinical interpretation of the cut-off result. */
export function categoryDescription(category: CutOffCategory): string {
  switch (category) {
    case 'Below cut-off':
      return 'Below the provisional PTSD cut-off of 33. This does not exclude PTSD.';
    case 'At or above cut-off':
      return 'Probable PTSD (33 or more is the provisional cut-off); diagnostic interview recommended.';
    default:
      return 'Not every PCL-5 item is answered, so the total cannot be compared with the cut-off.';
  }
}

/** The cut-off result as shown to the reader. */
export function categoryText(category: CutOffCategory, provisional: boolean): string {
  if (category === '') return 'Incomplete';
  return provisional ? `Provisional: ${category}` : category;
}

/** The total as shown to the reader. */
export function scoreText(
  totalScore: number | null,
  answeredTotal: number,
  provisional: boolean
): string {
  if (totalScore !== null) return `${totalScore} / 80`;
  return provisional ? `At least ${answeredTotal} / 80` : 'No total';
}

/** A cluster sub-score as shown to the reader. */
export function clusterText(score: number | null, max: number): string {
  return score === null ? 'Incomplete' : `${score} / ${max}`;
}

/** The DSM-5 symptom pattern as shown to the reader. */
export function dsm5Text(probableDsm5: boolean | null): string {
  if (probableDsm5 === null) return 'DSM-5 symptom pattern: incomplete';
  return probableDsm5
    ? 'DSM-5 symptom pattern met — probable PTSD (provisional)'
    : 'DSM-5 symptom pattern not met';
}

/** Lily-token colour triple for a fired-rule severity. */
export function severityColor(severity: 'low' | 'medium' | 'high' | 'critical'): string {
  switch (severity) {
    case 'low':
      return 'bg-base-300 text-base-content border-base-300';
    case 'medium':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-warning text-warning-content border-warning';
    case 'critical':
      return 'bg-error text-error-content border-error';
  }
}

/** Lily-token colour triple for an additional-flag priority. */
export function priorityColor(priority: 'critical' | 'high' | 'medium' | 'low'): string {
  switch (priority) {
    case 'critical':
    case 'high':
      return 'bg-error text-error-content border-error';
    case 'medium':
      return 'bg-warning text-warning-content border-warning';
    case 'low':
      return 'bg-base-300 text-base-content border-base-300';
  }
}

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

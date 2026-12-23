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

/**
 * MCAS Symptom Score category label.
 *   0-10  = Minimal symptom burden
 *   11-20 = Mild symptom burden
 *   21-30 = Moderate symptom burden
 *   31-40 = Severe symptom burden
 */
export function mcasCategory(score: number | null): string {
  if (score === null) return '';
  if (score <= 10) return 'Minimal';
  if (score <= 20) return 'Mild';
  if (score <= 30) return 'Moderate';
  return 'Severe';
}

/** The score as shown: "At least" while severities are unanswered. */
export function mcasScoreText(score: number | null, provisional: boolean): string {
  if (score === null) return 'Incomplete';
  return `${provisional ? 'At least ' : ''}${score}/40`;
}

/** The category as shown. The highest cannot rise, so it is never "at least". */
export function mcasCategoryText(category: string, provisional: boolean): string {
  if (!category) return 'Incomplete';
  return provisional && category !== 'Severe'
    ? `At least ${category.toLowerCase()} symptom burden`
    : `${category} symptom burden`;
}

/** Said wherever the score is reported. */
export const SCORE_NOTE =
  "This score is the form's own total. It is not a published or validated scale and does not diagnose MCAS.";

/** MCAS score colour class. */
export function mcasScoreColor(score: number | null): string {
  if (score === null) return 'bg-base-300 text-base-content border-base-300';
  if (score <= 10) return 'bg-success text-success-content border-success';
  if (score <= 20) return 'bg-info text-info-content border-info';
  if (score <= 30) return 'bg-warning text-warning-content border-warning';
  return 'bg-error text-error-content border-error';
}

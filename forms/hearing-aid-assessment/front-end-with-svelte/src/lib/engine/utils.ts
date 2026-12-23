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
 * HHIE-S score category label.
 *   0-8   = No handicap
 *   10-24 = Mild to moderate handicap
 *   26-40 = Significant handicap
 */
export function hhiesCategory(score: number | null): string {
  if (score === null) return '';
  if (score <= 8) return 'No handicap';
  if (score <= 24) return 'Mild to moderate handicap';
  return 'Significant handicap';
}

/** The total as shown: "At least" while questions are unanswered. */
export function hhiesScoreText(score: number | null, provisional: boolean): string {
  if (score === null) return 'Incomplete';
  return `${provisional ? 'At least ' : ''}${score}/40`;
}

/** The band as shown. The highest band cannot rise, so it is never "at least". */
export function hhiesCategoryText(category: string, provisional: boolean): string {
  if (!category) return 'Incomplete';
  return provisional && category !== 'Significant handicap'
    ? `At least ${category.toLowerCase()}`
    : category;
}

/** HHIE-S score colour class. */
export function hhiesScoreColor(score: number | null): string {
  if (score === null) return 'bg-base-300 text-base-content border-base-300';
  if (score <= 8) return 'bg-success text-success-content border-success';
  if (score <= 24) return 'bg-warning text-warning-content border-warning';
  return 'bg-error text-error-content border-error';
}

/**
 * Hearing loss grade based on PTA (pure tone average) in dB HL.
 * Uses WHO classification:
 *   0-25  = Normal
 *   26-40 = Mild
 *   41-60 = Moderate
 *   61-80 = Severe
 *   81+   = Profound
 */
export function hearingLossGrade(pta: number | null): string {
  if (pta === null) return 'Not tested';
  if (pta <= 25) return 'Normal';
  if (pta <= 40) return 'Mild';
  if (pta <= 60) return 'Moderate';
  if (pta <= 80) return 'Severe';
  return 'Profound';
}

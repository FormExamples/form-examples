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
 * Symptom Severity Score category label.
 *   0-2   = Minimal
 *   3-6   = Mild
 *   7-12  = Moderate
 *   13-18 = Severe
 */
export function severityCategory(score: number): string {
  if (score <= 2) return 'Minimal';
  if (score <= 6) return 'Mild';
  if (score <= 12) return 'Moderate';
  return 'Severe';
}

/** The score as text; a minimum while ratings are missing. */
export function scoreText(score: number | null, partialScore: number): string {
  if (score !== null) return `${score}/18`;
  return partialScore > 0 ? `At least ${partialScore}/18` : 'Incomplete';
}

/** The band as text: 'Incomplete' when withheld, "At least …" while it can still rise. */
export function categoryText(category: string, provisional = false): string {
  if (!category) return 'Incomplete';
  return provisional ? `At least ${category}` : category;
}

/** Colour class for a band; neutral when withheld. */
export function categoryColor(category: string): string {
  switch (category) {
    case 'Minimal':
      return 'bg-success text-success-content border-success';
    case 'Mild':
      return 'bg-info text-info-content border-info';
    case 'Moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'Severe':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Menopausal status display label. */
export function menopausalStatusLabel(status: string): string {
  switch (status) {
    case 'pre-menopausal':
      return 'Pre-menopausal';
    case 'peri-menopausal':
      return 'Peri-menopausal';
    case 'post-menopausal':
      return 'Post-menopausal';
    case 'unknown':
      return 'Unknown';
    default:
      return '';
  }
}

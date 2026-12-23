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
 * IPSS score category label.
 *   0-7   = Mild symptoms
 *   8-19  = Moderate symptoms
 *   20-35 = Severe symptoms
 */
export function ipssCategory(score: number): string {
  if (score <= 7) return 'Mild';
  if (score <= 19) return 'Moderate';
  return 'Severe';
}

/** Category text to show, which says when answers are missing. */
export function ipssCategoryText(label: string, provisional: boolean): string {
  if (label === '') return 'Incomplete';
  return provisional ? `At least: ${label}` : label;
}

/** Score text to show: "8 / 35", "At least 8 / 35" or "No total". */
export function ipssScoreText(score: number | null, answeredTotal: number): string {
  if (score !== null) return `${score} / 35`;
  return answeredTotal > 0 ? `At least ${answeredTotal} / 35` : 'No total';
}

/** Banner colour class. Plain until there is a category. */
export function ipssCategoryColor(label: string): string {
  if (label === 'Mild') return 'bg-success text-success-content border-success';
  if (label === 'Moderate') return 'bg-warning text-warning-content border-warning';
  if (label === 'Severe') return 'bg-error text-error-content border-error';
  return 'bg-base-200 text-base-content border-base-300';
}

/**
 * Quality of Life label.
 *   0 = Delighted
 *   1 = Pleased
 *   2 = Mostly satisfied
 *   3 = Mixed
 *   4 = Mostly dissatisfied
 *   5 = Unhappy
 *   6 = Terrible
 */
export function qolLabel(score: number): string {
  switch (score) {
    case 0:
      return 'Delighted';
    case 1:
      return 'Pleased';
    case 2:
      return 'Mostly satisfied';
    case 3:
      return 'Mixed';
    case 4:
      return 'Mostly dissatisfied';
    case 5:
      return 'Unhappy';
    case 6:
      return 'Terrible';
    default:
      return '';
  }
}

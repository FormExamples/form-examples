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
 * PSQI category: 0-5 is a good sleeper, more than 5 a poor sleeper.
 * The published method grades no further than that (Buysse 1989).
 */
export function psqiCategory(score: number): string {
  return score <= 5 ? 'Good sleep quality' : 'Poor sleep quality';
}

/** Category text to show, which says when answers are missing. */
export function psqiCategoryText(label: string, provisional: boolean): string {
  if (label === '') return 'Incomplete';
  return provisional ? `Provisional: ${label}` : label;
}

/** Score text to show: "8 / 21", "At least 8 / 21" or "No total". */
export function psqiScoreText(score: number | null, answeredPoints: number): string {
  if (score !== null) return `${score} / 21`;
  return answeredPoints > 0 ? `At least ${answeredPoints} / 21` : 'No total';
}

/** Banner colour class. Plain until there is a category. */
export function psqiCategoryColor(label: string): string {
  if (label === 'Good sleep quality') return 'bg-success text-success-content border-success';
  if (label === 'Poor sleep quality') return 'bg-warning text-warning-content border-warning';
  return 'bg-base-200 text-base-content border-base-300';
}

/** Calculate sleep efficiency percentage. */
export function sleepEfficiencyCalc(
  hoursAsleep: number | null,
  hoursInBed: number | null
): number | null {
  if (hoursAsleep === null || hoursInBed === null || hoursInBed <= 0) return null;
  return (hoursAsleep / hoursInBed) * 100;
}

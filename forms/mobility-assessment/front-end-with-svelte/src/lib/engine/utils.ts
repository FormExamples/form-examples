import type { GradingResult } from './types';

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
 * Tinetti total score category label.
 *   25-28 = Low fall risk
 *   19-24 = Moderate fall risk
 *   0-18  = High fall risk
 */
export function tinettiCategory(score: number): string {
  if (score >= 25) return 'Low fall risk';
  if (score >= 19) return 'Moderate fall risk';
  return 'High fall risk';
}

type TinettiDisplay = Pick<
  GradingResult,
  'tinettiTotal' | 'highestPossibleScore' | 'tinettiCategory' | 'provisional'
>;

/** The total as shown to the reader: final, "at most", or incomplete. */
export function tinettiScoreText(result: TinettiDisplay): string {
  if (result.tinettiTotal !== null) return `${result.tinettiTotal} / 28`;
  return result.provisional ? `At most ${result.highestPossibleScore} / 28` : 'Incomplete';
}

/** The category as shown to the reader. A withheld category is never blank. */
export function tinettiCategoryText(result: TinettiDisplay): string {
  if (result.tinettiCategory === '') return 'Fall risk withheld until every item is answered';
  return result.provisional
    ? `${result.tinettiCategory} (provisional: at least this risk)`
    : result.tinettiCategory;
}

/** A subscore out of its maximum, or "Incomplete". */
export function subscoreText(score: number | null, max: number): string {
  return score === null ? 'Incomplete' : `${score} / ${max}`;
}

/** Tinetti category colour class. Neutral while the category is withheld. */
export function tinettiCategoryColor(category: string): string {
  switch (category) {
    case 'Low fall risk':
      return 'bg-success text-success-content border-success';
    case 'Moderate fall risk':
      return 'bg-warning text-warning-content border-warning';
    case 'High fall risk':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/**
 * TUG (Timed Up and Go) category.
 *   <10s   = Freely mobile
 *   10-14s = Mostly independent
 *   14-20s = Variable mobility
 *   >20s   = Impaired mobility
 */
export function tugCategory(timeSeconds: number | null): string {
  if (timeSeconds === null) return 'Not assessed';
  if (timeSeconds < 10) return 'Freely mobile';
  if (timeSeconds <= 14) return 'Mostly independent';
  if (timeSeconds <= 20) return 'Variable mobility';
  return 'Impaired mobility';
}

/** TUG score colour class. */
export function tugScoreColor(timeSeconds: number | null): string {
  if (timeSeconds === null) return 'bg-base-300 text-base-content border-base-300';
  if (timeSeconds < 10) return 'bg-success text-success-content border-success';
  if (timeSeconds <= 14) return 'bg-info text-info-content border-info';
  if (timeSeconds <= 20) return 'bg-warning text-warning-content border-warning';
  return 'bg-error text-error-content border-error';
}

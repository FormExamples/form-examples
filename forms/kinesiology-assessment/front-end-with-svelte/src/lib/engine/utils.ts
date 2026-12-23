import type { GradingResult, RiskBand } from './types';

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
 * FMS score category label.
 *    0-14 = Increased injury risk
 *   15-17 = Moderate injury risk
 *   18-21 = Low injury risk
 */
export function fmsCategory(score: number): string {
  if (score >= 18) return 'Low injury risk';
  if (score >= 15) return 'Moderate injury risk';
  return 'Increased injury risk';
}

/** Risk band of an FMS total. The published threshold is 14. */
export function riskBand(score: number): Exclude<RiskBand, ''> {
  if (score >= 18) return 'low-risk';
  return score >= 15 ? 'moderate-risk' : 'at-risk';
}

type FMSDisplay = Pick<
  GradingResult,
  'totalScore' | 'highestPossibleScore' | 'fmsCategoryLabel' | 'riskBand' | 'provisional'
>;

/** The total as shown to the reader: final, "at most", or incomplete. */
export function fmsScoreText(result: FMSDisplay): string {
  if (result.totalScore !== null) return `${result.totalScore} / 21`;
  return result.provisional ? `At most ${result.highestPossibleScore} / 21` : 'Incomplete';
}

/** The category as shown to the reader. A withheld category is never blank. */
export function fmsCategoryText(result: FMSDisplay): string {
  if (result.riskBand === '') return 'Injury risk withheld until every pattern is scored';
  return result.provisional
    ? `${result.fmsCategoryLabel} (provisional: at least this risk)`
    : result.fmsCategoryLabel;
}

/** Risk band colour class (Lily design tokens). Neutral while withheld. */
export function riskBandColor(band: RiskBand): string {
  switch (band) {
    case 'low-risk':
      return 'bg-success text-success-content border-success';
    case 'moderate-risk':
      return 'bg-warning text-warning-content border-warning';
    case 'at-risk':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

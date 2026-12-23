import type { GradingResult, RiskLevel } from './types';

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
 * Risk score category.
 *   0-2  = Low Risk
 *   3-5  = Moderate Risk
 *   6+   = High Risk
 */
export function riskCategory(score: number): RiskLevel {
  if (score <= 2) return 'Low';
  if (score <= 5) return 'Moderate';
  return 'High';
}

/** Risk level label for display. */
export function riskLabel(score: number): string {
  const level = riskCategory(score);
  return `Risk Score ${score} - ${level} Risk`;
}

/** Risk level colour class. */
export function riskColor(score: number): string {
  if (score <= 2) return 'bg-success text-success-content border-success';
  if (score <= 5) return 'bg-warning text-warning-content border-warning';
  return 'bg-error text-error-content border-error';
}

/** Risk level colour class for the report banner. */
export function riskLevelColor(level: RiskLevel): string {
  switch (level) {
    case 'Low':
      return 'bg-success text-success-content border-success';
    case 'Moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'High':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Risk level as shown, marked "at least" while a missing answer could raise it. */
export function riskLevelDisplay(result: Pick<GradingResult, 'riskLevel' | 'provisional'>): string {
  if (result.riskLevel === '') return 'Incomplete';
  return `${result.provisional ? 'At least: ' : ''}${result.riskLevel} Risk`;
}

/** Risk score as shown; a partial score is marked as a minimum. */
export function riskScoreDisplay(
  result: Pick<GradingResult, 'riskScore' | 'minimumScore'>
): string {
  return result.riskScore === null
    ? `at least ${result.minimumScore} (incomplete)`
    : String(result.riskScore);
}

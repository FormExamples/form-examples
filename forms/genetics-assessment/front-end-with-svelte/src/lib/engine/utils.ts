import type { GradingResult, RiskLevel } from './types';

/** Friendly label for a genetic RiskLevel. */
export function riskLevelLabel(level: RiskLevel): string {
  switch (level) {
    case 'low':
      return 'Low Risk';
    case 'moderate':
      return 'Moderate Risk';
    case 'high':
      return 'High Risk';
    default:
      return 'Incomplete';
  }
}

/** Lily-token colour class for a risk-level banner / badge. */
export function riskLevelColor(level: RiskLevel): string {
  switch (level) {
    case 'low':
      return 'bg-success text-success-content border-success';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Friendly label for a fired-rule severity. */
export function severityLabel(sev: RiskLevel): string {
  switch (sev) {
    case 'low':
      return 'Low';
    case 'moderate':
      return 'Moderate';
    case 'high':
      return 'High';
    default:
      return '';
  }
}

/** Lily-token colour class for a fired-rule severity badge. */
export function severityColor(sev: RiskLevel): string {
  switch (sev) {
    case 'low':
      return 'bg-success text-success-content border-success';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Lily-token colour class for an additional-flag priority. */
export function priorityColor(priority: 'high' | 'medium' | 'low'): string {
  switch (priority) {
    case 'high':
      return 'bg-error text-error-content border-error';
    case 'medium':
      return 'bg-warning text-warning-content border-warning';
    case 'low':
      return 'bg-base-300 text-base-content border-base-300';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Order risk-level severities so the highest contributing rule wins. */
export function maxRiskLevel(a: RiskLevel, b: RiskLevel): RiskLevel {
  const order: Record<RiskLevel, number> = { '': 0, low: 1, moderate: 2, high: 3 };
  return order[a] >= order[b] ? a : b;
}

/** Calculate age (whole years) from a date-of-birth ISO string. */
export function calculateAge(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

/** Risk level as shown, marked "at least" while a missing answer could raise it. */
export function riskLevelDisplay(result: Pick<GradingResult, 'riskLevel' | 'provisional'>): string {
  const label = riskLevelLabel(result.riskLevel);
  return result.provisional ? `At least: ${label}` : label;
}

/** Manchester score as shown; a partial score is marked as a minimum. */
export function manchesterDisplay(
  result: Pick<GradingResult, 'manchesterScore' | 'manchesterMinimum'>
): string {
  return result.manchesterScore === null
    ? `at least ${result.manchesterMinimum} (incomplete)`
    : String(result.manchesterScore);
}

/** Bethesda criteria met as shown; a partial count is marked as a minimum. */
export function bethesdaDisplay(
  result: Pick<GradingResult, 'bethesdaMet' | 'bethesdaMinimum'>
): string {
  return result.bethesdaMet === null
    ? `at least ${result.bethesdaMinimum} / 5 (incomplete)`
    : `${result.bethesdaMet} / 5`;
}

/** What the Manchester score here leaves out, because the form does not ask for it. */
export const MANCHESTER_NOTE =
  'Leaves out breast cancer from 50, and ovarian and prostate cancer from 60: the full score can be higher.';

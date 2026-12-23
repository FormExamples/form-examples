import type { RebaResult, RebaRiskLevel } from './types';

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

/** REBA risk level label. */
export function rebaRiskLevel(score: number): RebaRiskLevel {
  if (score <= 1) return 'Negligible risk';
  if (score <= 3) return 'Low risk';
  if (score <= 7) return 'Medium risk';
  if (score <= 10) return 'High risk';
  return 'Very high risk';
}

/** Heading for a result: the score and level, "At least" while provisional, or "Incomplete". */
export function rebaResultLabel(result: RebaResult): string {
  if (result.riskLevel === '') return 'Incomplete';
  if (result.provisional) return `At least REBA ${result.minimumScore} - ${result.riskLevel}`;
  return `REBA ${result.rebaScore} - ${result.riskLevel}`;
}

/** What the result asks for, in the published action levels. */
export function rebaResultAction(result: RebaResult): string {
  const missing = `REBA inputs not recorded: ${result.missingItems.length} of 12`;
  if (result.riskLevel === '') return `No risk level yet. ${missing}`;
  const action = rebaActionLevel(result.riskLevel);
  return result.provisional ? `${action}. Provisional. ${missing}` : action;
}

/** Action level description for a given REBA risk level. */
export function rebaActionLevel(riskLevel: string): string {
  switch (riskLevel) {
    case 'Negligible risk':
      return 'No action required';
    case 'Low risk':
      return 'Action may be necessary';
    case 'Medium risk':
      return 'Action necessary';
    case 'High risk':
      return 'Action necessary soon';
    case 'Very high risk':
      return 'Immediate action required';
    default:
      return 'Incomplete';
  }
}

/** REBA risk level colour class (Lily token utilities). */
export function rebaRiskColor(riskLevel: string): string {
  switch (riskLevel) {
    case 'Negligible risk':
      return 'bg-success text-success-content border-success';
    case 'Low risk':
      return 'bg-info text-info-content border-info';
    case 'Medium risk':
    case 'High risk':
      return 'bg-warning text-warning-content border-warning';
    case 'Very high risk':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-200 text-base-content border-base-300';
  }
}

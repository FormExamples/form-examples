import type { EligibleConditionCode, Outcome, RedirectTarget, RulePriority } from './types';

/** Today's date as YYYY-MM-DD, on the user's calendar. */
export function todayIso(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/** Whole years of age today, or null when the birth date is missing or not a date. */
export function ageInYears(birthDate: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  const today = todayIso();
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

/** Add whole years to a YYYY-MM-DD date. Returns '' when it is not a date. */
export function addYears(date: string, years: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (isNaN(d.getTime())) return '';
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString().slice(0, 10);
}

/** Tailwind colour classes for a priority badge. */
export function priorityColor(priority: RulePriority | ''): string {
  switch (priority) {
    case 'high':
      return 'bg-error text-error-content border-error';
    case 'medium':
      return 'bg-warning text-warning-content border-warning';
    case 'low':
      return 'bg-warning text-warning-content border-warning';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Human-readable label for a priority. */
export function priorityLabel(priority: RulePriority | ''): string {
  switch (priority) {
    case 'high':
      return 'High';
    case 'medium':
      return 'Medium';
    case 'low':
      return 'Low';
    default:
      return '';
  }
}

/** Numeric ordering for priority sort: high, then medium, then low. */
export function priorityOrder(priority: RulePriority): number {
  switch (priority) {
    case 'high':
      return 1;
    case 'medium':
      return 2;
    case 'low':
      return 3;
  }
}

/** True when a string looks like a non-empty trimmed value. */
export function isFilled(value: string): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Ten digits, spaces and hyphens ignored. The check digit is not tested. */
export function looksLikeNhsNumber(value: string): boolean {
  return /^\d{10}$/.test(value.replace(/[\s-]/g, ''));
}

/** The outcome in words; an undecided form is "Incomplete", never blank. */
export function outcomeLabel(outcome: Outcome): string {
  switch (outcome) {
    case 'eligible':
      return 'Eligible';
    case 'ineligible':
      return 'Ineligible';
    case 'requires-clarification':
      return 'Requires clarification';
    default:
      return 'Incomplete';
  }
}

/** What the practitioner should do next. */
export function nextAction(outcome: Outcome, redirectTo: RedirectTarget): string {
  if (redirectTo === 'FW8') return 'Apply for the FW8 maternity exemption instead';
  if (redirectTo === 'age-exemption') return 'Use the age exemption; no FP92A is needed';
  switch (outcome) {
    case 'eligible':
      return 'Post the original signed FP92A to NHSBSA Bridge House';
    case 'ineligible':
      return 'Do not post the FP92A; consider the NHS Low Income Scheme or a prepayment certificate';
    case 'requires-clarification':
      return 'Complete the detail of the selected condition';
    default:
      return 'Complete the missing parts of the application';
  }
}

/** Human-readable label for an eligible-condition code. */
export function conditionLabel(code: EligibleConditionCode | ''): string {
  switch (code) {
    case 'permanent-fistula':
      return 'Permanent fistula requiring continuous surgical dressing or appliance';
    case 'hypoadrenalism':
      return "Hypoadrenalism (e.g. Addison's disease) on substitution therapy";
    case 'diabetes-insipidus-or-hypopituitarism':
      return 'Diabetes insipidus or hypopituitarism';
    case 'diabetes-mellitus-not-diet-only':
      return 'Diabetes mellitus (not diet alone)';
    case 'hypoparathyroidism':
      return 'Hypoparathyroidism';
    case 'myasthenia-gravis':
      return 'Myasthenia gravis';
    case 'myxoedema':
      return 'Myxoedema (hypothyroidism requiring thyroid hormone replacement)';
    case 'epilepsy-on-anticonvulsant':
      return 'Epilepsy requiring continuous anticonvulsive therapy';
    case 'continuing-physical-disability':
      return 'Continuing physical disability — cannot leave home unaided';
    case 'cancer-or-effects':
      return 'Cancer (active treatment, effects of cancer, or effects of treatment)';
    default:
      return '';
  }
}

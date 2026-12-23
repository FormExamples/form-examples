import type { MMSECategory, MMSEScore } from './types';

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
 * MMSE category (Tombaugh and McIntyre, 1992): 24-30 normal cognition, 18-23
 * mild impairment, 0-17 severe impairment.
 */
export function mmseCategory(score: number): MMSECategory {
  if (score >= 24) return 'Normal cognition';
  if (score >= 18) return 'Mild cognitive impairment';
  return 'Severe cognitive impairment';
}

/** The MMSE category as shown to the reader. */
export function mmseCategoryText(category: MMSECategory | '', provisional: boolean): string {
  if (category === '') return 'Incomplete';
  return provisional ? `At least: ${category}` : category;
}

/** The MMSE total as shown to the reader. */
export function mmseScoreText(
  result: Pick<MMSEScore, 'mmseScore' | 'highestTotal' | 'provisional'>
): string {
  if (result.mmseScore !== null) return `${result.mmseScore} / 30`;
  return result.provisional ? `At most ${result.highestTotal} / 30` : 'No total';
}

/** MMSE category colour class (Lily design-system tokens). */
export function mmseCategoryColor(category: MMSECategory | ''): string {
  switch (category) {
    case 'Normal cognition':
      return 'bg-success text-success-content border-success';
    case 'Mild cognitive impairment':
      return 'bg-warning text-warning-content border-warning';
    case 'Severe cognitive impairment':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-200 text-base-content border-base-300';
  }
}

/** Referral source label. */
export function referralSourceLabel(source: string): string {
  switch (source) {
    case 'gp':
      return 'GP';
    case 'neurologist':
      return 'Neurologist';
    case 'psychiatrist':
      return 'Psychiatrist';
    case 'geriatrician':
      return 'Geriatrician';
    case 'self':
      return 'Self';
    case 'family':
      return 'Family';
    case 'other':
      return 'Other';
    default:
      return '';
  }
}

/** Referral reason label. */
export function referralReasonLabel(reason: string): string {
  switch (reason) {
    case 'memory-concern':
      return 'Memory concern';
    case 'confusion':
      return 'Confusion';
    case 'behavioural-change':
      return 'Behavioural change';
    case 'functional-decline':
      return 'Functional decline';
    case 'screening':
      return 'Screening';
    case 'follow-up':
      return 'Follow-up';
    case 'other':
      return 'Other';
    default:
      return '';
  }
}

/** Education level label. */
export function educationLabel(level: string): string {
  switch (level) {
    case 'none':
      return 'No formal education';
    case 'primary':
      return 'Primary school';
    case 'secondary':
      return 'Secondary school';
    case 'university':
      return 'University/College';
    case 'postgraduate':
      return 'Postgraduate';
    default:
      return '';
  }
}

/** ADL independence label. */
export function adlLabel(level: string): string {
  switch (level) {
    case 'independent':
      return 'Independent';
    case 'needs-some-help':
      return 'Needs some help';
    case 'needs-significant-help':
      return 'Needs significant help';
    case 'fully-dependent':
      return 'Fully dependent';
    default:
      return '';
  }
}

import type { HearingGrade } from './types';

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
 * Severity order. '' (not measured) ranks above normal and below every loss: an
 * unmeasured ear keeps a result from being normal, and never hides a loss.
 */
export const GRADE_ORDER: Record<HearingGrade, number> = {
  normal: 0,
  '': 1,
  mild: 2,
  moderate: 3,
  severe: 4,
  profound: 5
};

/** Classify dB HL value into WHO hearing loss grade; '' when not measured. */
export function classifyDbHL(dbHL: number | null): HearingGrade {
  if (dbHL === null) return '';
  if (dbHL <= 25) return 'normal';
  if (dbHL <= 40) return 'mild';
  if (dbHL <= 60) return 'moderate';
  if (dbHL <= 80) return 'severe';
  return 'profound';
}

/** Get the worse (higher severity) of two hearing grades. */
export function worseGrade(a: HearingGrade, b: HearingGrade): HearingGrade {
  return GRADE_ORDER[a] >= GRADE_ORDER[b] ? a : b;
}

/** Compare two hearing grades numerically. Returns negative if a < b, 0 if equal, positive if a > b. */
export function compareGrades(a: HearingGrade, b: HearingGrade): number {
  return GRADE_ORDER[a] - GRADE_ORDER[b];
}

/** Hearing grade label for display. */
export function hearingGradeLabel(grade: string): string {
  switch (grade) {
    case 'normal':
      return 'Normal Hearing (<=25 dB HL)';
    case 'mild':
      return 'Mild Hearing Loss (26-40 dB HL)';
    case 'moderate':
      return 'Moderate Hearing Loss (41-60 dB HL)';
    case 'severe':
      return 'Severe Hearing Loss (61-80 dB HL)';
    case 'profound':
      return 'Profound Hearing Loss (>80 dB HL)';
    default:
      return 'Incomplete';
  }
}

/** Hearing grade as shown, marked "At least" while an unmeasured ear could make it worse. */
export function hearingGradeDisplay(result: {
  hearingGrade: string;
  provisional: boolean;
}): string {
  return `${result.provisional ? 'At least: ' : ''}${hearingGradeLabel(result.hearingGrade)}`;
}

/** Hearing grade colour class. */
export function hearingGradeColor(grade: string): string {
  switch (grade) {
    case 'normal':
      return 'bg-success text-success-content border-success';
    case 'mild':
      return 'bg-warning text-warning-content border-warning';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'severe':
      return 'bg-error text-error-content border-error';
    case 'profound':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Affected ear label for display. */
export function affectedEarLabel(ear: string): string {
  switch (ear) {
    case 'left':
      return 'Left';
    case 'right':
      return 'Right';
    case 'both':
      return 'Both';
    default:
      return 'N/A';
  }
}

/** Hearing loss type label for display. */
export function hearingLossTypeLabel(type: string): string {
  switch (type) {
    case 'conductive':
      return 'Conductive';
    case 'sensorineural':
      return 'Sensorineural';
    case 'mixed':
      return 'Mixed';
    default:
      return 'N/A';
  }
}

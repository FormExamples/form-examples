import type { OETGrade } from '#lib/engine/types.js';

/** Theme colours for a grade; neutral when the grade is withheld. */
export function gradeColor(grade: OETGrade): string {
  switch (grade) {
    case 'A':
    case 'B':
      return 'bg-success text-success-content border-success';
    case 'C+':
    case 'C':
      return 'bg-warning text-warning-content border-warning';
    case 'D':
    case 'E':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

import type { GradingResult, OETGrade } from './types.js';

/** What a grade means, in the words of spec section 3. */
export function gradeLabel(grade: OETGrade): string {
  switch (grade) {
    case 'A':
      return 'High-level professional proficiency';
    case 'B':
      return 'Good professional proficiency; the grade most UK regulators ask for';
    case 'C+':
      return 'Functional proficiency; below the grade most UK regulators ask for';
    case 'C':
      return 'Lower functional proficiency; further practice needed';
    case 'D':
      return 'Limited; well below the functional threshold';
    case 'E':
      return 'Very limited; well below the functional threshold';
    default:
      return 'A criterion is not rated, so no grade is given';
  }
}

/** The grade as shown: "Grade B", "Grade C or lower", or "Incomplete". */
export function gradeText(grading: Pick<GradingResult, 'grade' | 'provisional'>): string {
  if (grading.grade === '') return 'Incomplete';
  return grading.provisional && grading.grade !== 'E'
    ? `Grade ${grading.grade} or lower`
    : `Grade ${grading.grade}`;
}

/** A total out of its maximum, or "Incomplete". */
export function scoreText(score: number | null, max: number): string {
  return score === null ? 'Incomplete' : `${score} / ${max}`;
}

/** Up to eight names, then "and N more". */
export function listItems(items: string[]): string {
  if (items.length <= 8) return items.join(', ');
  return `${items.slice(0, 8).join(', ')} and ${items.length - 8} more`;
}

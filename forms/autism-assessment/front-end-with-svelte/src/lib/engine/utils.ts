import { aq10ScoringDirections } from './aq10-rules';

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
 * AQ-10 score category label.
 *   0-5  = Below threshold
 *   6-10 = At or above threshold
 *   ''   = withheld: items are unanswered and the points so far are below 6
 */
export function aq10Category(score: number | null, minimumScore: number): string {
  if (minimumScore >= 6) return 'At or above threshold';
  return score === null ? '' : 'Below threshold';
}

/** Score for display: "N / 10", "At least N / 10", or "Incomplete". */
export function aq10ScoreDisplay(score: number | null, minimumScore: number): string {
  if (score !== null) return `${score} / 10`;
  return minimumScore > 0 ? `At least ${minimumScore} / 10` : 'Incomplete';
}

/** AQ-10 score label for display. */
export function aq10ScoreLabel(score: number | null, minimumScore: number): string {
  return `AQ-10 ${aq10ScoreDisplay(score, minimumScore)} - ${aq10Category(score, minimumScore) || 'Incomplete'}`;
}

/** AQ-10 score colour class. */
export function aq10ScoreColor(score: number | null, minimumScore: number): string {
  if (score === null && minimumScore < 6) return 'bg-base-300 text-base-content border-base-300';
  if (minimumScore <= 3) return 'bg-success text-success-content border-success';
  if (minimumScore <= 5) return 'bg-warning text-warning-content border-warning';
  if (minimumScore <= 8) return 'bg-warning text-warning-content border-warning';
  return 'bg-error text-error-content border-error';
}

/** Age group label. */
export function ageGroupLabel(ageGroup: string): string {
  switch (ageGroup) {
    case 'child':
      return 'Child (under 12)';
    case 'adolescent':
      return 'Adolescent (12-17)';
    case 'adult':
      return 'Adult (18+)';
    default:
      return '';
  }
}

/** Referral source label. */
export function referralSourceLabel(source: string): string {
  switch (source) {
    case 'self':
      return 'Self-referral';
    case 'gp':
      return 'GP / Primary care';
    case 'school':
      return 'School / Education';
    case 'employer':
      return 'Employer / Occupational health';
    case 'family':
      return 'Family member';
    case 'other':
      return 'Other';
    default:
      return '';
  }
}

/** The score, 0 or 1, for one answer; null when the question is unanswered. */
export function aq10ScoreFromResponse(questionNumber: number, response: string): 0 | 1 | null {
  if (!response) return null;
  return response.endsWith(`-${aq10ScoringDirections[questionNumber]}`) ? 1 : 0;
}

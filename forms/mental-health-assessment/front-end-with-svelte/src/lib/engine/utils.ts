import type { GradingResult, ScoreResult } from './types';
import { auditCThreshold } from './mh-rules';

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

/** Severity level label for display. */
export function severityLabel(level: string): string {
  switch (level) {
    case 'minimal':
      return 'Minimal';
    case 'mild':
      return 'Mild';
    case 'moderate':
      return 'Moderate';
    case 'moderately-severe':
      return 'Moderately Severe';
    case 'severe':
      return 'Severe';
    case '':
      return 'Incomplete';
    default:
      return level;
  }
}

/** Severity level colour class, mapped to Lily Design System tokens. */
export function severityColor(level: string): string {
  switch (level) {
    case 'minimal':
      return 'bg-success text-success-content border-success';
    case 'mild':
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'moderately-severe':
    case 'severe':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** A questionnaire total as shown to the reader. */
export function scoreText(result: ScoreResult): string {
  if (result.score !== null) return `${result.score} / ${result.maxScore}`;
  return result.provisional ? `At least ${result.answeredTotal} / ${result.maxScore}` : 'No total';
}

/** The AUDIT-C total and what it means, as shown to the reader. */
export function auditCText(result: GradingResult): {
  score: string;
  label: string;
  positive: boolean;
} {
  const positive = result.auditCAnsweredTotal >= auditCThreshold;
  if (result.auditC === null && !positive)
    return { score: 'No total', label: 'Incomplete', positive };
  return {
    score: `${result.auditC === null ? 'At least ' : ''}${result.auditCAnsweredTotal} / 12`,
    label: positive
      ? 'Hazardous drinking screen positive'
      : `Below the screening threshold of ${auditCThreshold}`,
    positive
  };
}

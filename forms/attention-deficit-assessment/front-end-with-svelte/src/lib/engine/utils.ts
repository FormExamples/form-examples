import type { ASRSScore, ADHDClassification, AssessmentData } from './types';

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

/** Sum an array of ASRS scores, treating null as 0. */
export function sumScores(scores: ASRSScore[]): number {
  return scores.reduce<number>((sum, s) => sum + (s ?? 0), 0);
}

/** Count how many Part A items are in the "shaded" (clinically significant) range.
 *  For ASRS v1.1 Part A Screener:
 *  - Items 1-3 (inattentive): score >= 2 (Sometimes or more) is in shaded range
 *  - Items 4-6 (hyperactive): score >= 3 (Often or more) is in shaded range
 */
export function countPartAShadedItems(
  focusDifficulty: ASRSScore,
  organizationDifficulty: ASRSScore,
  rememberingDifficulty: ASRSScore,
  avoidingTasks: ASRSScore,
  fidgeting: ASRSScore,
  overlyActive: ASRSScore
): number {
  let count = 0;
  // Items 1-3 (shaded threshold: >= 2)
  if ((focusDifficulty ?? 0) >= 2) count++;
  if ((organizationDifficulty ?? 0) >= 2) count++;
  if ((rememberingDifficulty ?? 0) >= 2) count++;
  // Items 4-6 (shaded threshold: >= 3)
  if ((avoidingTasks ?? 0) >= 3) count++;
  if ((fidgeting ?? 0) >= 3) count++;
  if ((overlyActive ?? 0) >= 3) count++;
  return count;
}

/** Sum of the answers, or null while any is missing: a part total would read as final. */
export function completeSum(scores: ASRSScore[]): number | null {
  return scores.some((score) => score === null || score === undefined) ? null : sumScores(scores);
}

/** How many ASRS questions have no answer. */
export function countUnansweredAsrs(data: AssessmentData): number {
  return [...Object.values(data.asrsPartA), ...Object.values(data.asrsPartB)].filter(
    (score) => score === null || score === undefined
  ).length;
}

/**
 * Screening result from Part A alone, the only part with a published
 * threshold. A negative result waits for all six answers; four shaded answers
 * settle a positive one.
 */
export function classifyPartA(shadedCount: number, partAComplete: boolean): ADHDClassification {
  if (shadedCount >= 4) return 'highly-consistent';
  return partAComplete ? 'unlikely' : '';
}

/** ASRS frequency label. */
export function asrsFrequencyLabel(score: ASRSScore): string {
  switch (score) {
    case 0:
      return 'Never';
    case 1:
      return 'Rarely';
    case 2:
      return 'Sometimes';
    case 3:
      return 'Often';
    case 4:
      return 'Very Often';
    default:
      return 'Not answered';
  }
}

/** Friendly label for the screening result. */
export function asrsClassificationLabel(classification: string, provisional = false): string {
  switch (classification) {
    case 'unlikely':
      return 'Screen negative';
    case 'highly-consistent':
      return provisional
        ? 'Provisional: symptoms highly consistent with adult ADHD'
        : 'Symptoms highly consistent with adult ADHD';
    default:
      return 'Incomplete';
  }
}

/** A score out of its maximum, or that there is none yet. */
export function asrsScoreText(score: number | null, max: number): string {
  return score === null ? 'Incomplete' : `${score} / ${max}`;
}

/** ADHD classification colour class. */
export function asrsClassificationColor(classification: string): string {
  switch (classification) {
    case 'unlikely':
      return 'bg-success text-success-content border-success';
    case 'highly-consistent':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

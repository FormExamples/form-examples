import type { AssessmentData, HearingGrade, FiredRule } from './types';
import { hearingRules } from './hearing-rules';
import { classifyDbHL, worseGrade } from './utils';

/**
 * Pure function: evaluates all hearing rules against patient data.
 * Returns the maximum grade among all fired rules (worst finding),
 * or 'normal' when both ears are measured and no rule fired. While an ear is
 * unmeasured the grade is withheld ('') or provisional.
 *
 * The primary grading is based on the WHO Classification using
 * pure tone average (PTA) values, with additional rules for
 * speech audiometry, tinnitus, vestibular, and functional impact.
 */
export function calculateHearingGrade(data: AssessmentData): {
  hearingGrade: HearingGrade;
  provisional: boolean;
  firedRules: FiredRule[];
  ptaGrade: HearingGrade;
  rightGrade: HearingGrade;
  leftGrade: HearingGrade;
} {
  const firedRules: FiredRule[] = [];

  for (const rule of hearingRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          system: rule.system,
          description: rule.description,
          grade: rule.grade
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading
      console.warn(`Hearing rule ${rule.id} evaluation failed:`, e);
    }
  }

  // Determine grade from PTA values first (primary classification)
  const rightGrade = classifyDbHL(data.audiometricResults.pureToneAverageRight);
  const leftGrade = classifyDbHL(data.audiometricResults.pureToneAverageLeft);
  const ptaGrade = worseGrade(rightGrade, leftGrade);

  // Then consider fired rules that may elevate the grade.
  const hearingGrade = firedRules.reduce<HearingGrade>(
    (worst, r) => worseGrade(worst, r.grade),
    ptaGrade
  );

  // While an ear is unmeasured, 'normal' is withheld ('' outranks it) and a loss
  // already found is the least it can be.
  const provisional =
    (rightGrade === '' || leftGrade === '') && hearingGrade !== '' && hearingGrade !== 'profound';

  return { hearingGrade, provisional, firedRules, ptaGrade, rightGrade, leftGrade };
}

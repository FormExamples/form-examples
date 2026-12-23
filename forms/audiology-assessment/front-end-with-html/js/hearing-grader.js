import { hearingRules } from './hearing-rules.js';
import { classifyDbHL, worseGrade } from './types.js';

// Pure function: evaluates all hearing rules against patient data and
// returns the maximum grade among all fired rules and per-ear PTA
// classification, or 'normal' when both ears are measured and no rule fired.
// While an ear is unmeasured the grade is withheld ('') or provisional.
//
// Mirrors src/lib/engine/hearing-grader.ts in the SvelteKit form.

function calculateHearingGrade(data) {
  const firedRules = [];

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
      console.warn('Hearing rule ' + rule.id + ' evaluation failed:', e);
    }
  }

  // Determine grade from PTA values first (primary classification).
  const rightGrade = classifyDbHL(data.audiometricResults.pureToneAverageRight);
  const leftGrade = classifyDbHL(data.audiometricResults.pureToneAverageLeft);
  const ptaGrade = worseGrade(rightGrade, leftGrade);

  // Then consider fired rules that may elevate the grade.
  const hearingGrade = firedRules.reduce((worst, r) => worseGrade(worst, r.grade), ptaGrade);

  // While an ear is unmeasured, 'normal' is withheld ('' outranks it) and a loss
  // already found is the least it can be.
  const provisional =
    (rightGrade === '' || leftGrade === '') && hearingGrade !== '' && hearingGrade !== 'profound';

  return { hearingGrade, provisional, firedRules, ptaGrade, rightGrade, leftGrade };
}

export { calculateHearingGrade };

import type { AssessmentData, VAGrade, FiredRule } from './types';
import { snellenToDecimal } from './utils';
import { unansweredVisionItems, vaRules } from './va-rules';

/** VA grade severity ordering for comparison. */
const gradeOrder: Record<VAGrade, number> = {
  '': 0,
  normal: 0,
  mild: 1,
  moderate: 2,
  severe: 3,
  blindness: 4
};

/**
 * Pure function: evaluates all VA rules against patient data.
 * Returns the maximum (worst) grade among all fired rules,
 * defaulting to 'normal' for healthy eyes with no fired rules. 'normal' is
 * withheld ('') while a finding it depends on is unanswered.
 */
export function calculateVisualAcuityGrade(data: AssessmentData): {
  vaGrade: VAGrade;
  provisional: boolean;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  for (const rule of vaRules) {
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
      console.warn(`VA rule ${rule.id} evaluation failed:`, e);
    }
  }

  const worst: VAGrade =
    firedRules.length === 0
      ? 'normal'
      : firedRules.reduce<VAGrade>((max, rule) => {
          return gradeOrder[rule.grade] > gradeOrder[max] ? rule.grade : max;
        }, 'normal');

  // Findings other than acuity reach "moderate" at most, so a moderate grade can
  // only get worse while neither eye has a readable acuity.
  const va = data.visualAcuity;
  const noAcuity =
    snellenToDecimal(va.distanceVaRightCorrected) === null &&
    snellenToDecimal(va.distanceVaLeftCorrected) === null;
  const incomplete = unansweredVisionItems(data).length > 0;
  const provisional = (incomplete && worst === 'mild') || (noAcuity && worst === 'moderate');
  const vaGrade: VAGrade = incomplete && worst === 'normal' ? '' : worst;

  return { vaGrade, provisional, firedRules };
}

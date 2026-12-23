import type { AssessmentData, ClassificationRule, FiredRule, GradingResult, Status } from './types';
import { classificationRules, deriveContext, gradingComplete } from './diabetes-eye-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Completeness status: complete when both eyes have an R and M grade (or are
 * marked ungradable); otherwise incomplete.
 */
export function computeStatus(d: AssessmentData): Status {
  return gradingComplete(d) ? 'complete' : 'incomplete';
}

/**
 * Pure function: compute the full diabetes-eye-screening classification for the
 * supplied screening data. The engine first derives the worst-eye summary
 * across both eyes, then applies the gated first-match classification cascade in
 * `classificationRules`. This is a result-classification outcome, NOT a numeric
 * score, cut-off, or band table.
 *
 * Classification algorithm (spec §4). Retinopathy severity ranks
 * R0 < R1 < R2 < R3S < R3A. Take the worst R and M grade across both eyes plus
 * any ungradable marker, then map to a recall / referral pathway by clinical
 * urgency (most urgent wins):
 *   worstRetinopathy == 'R3A'                              -> refer-hes-urgent     (null)
 *   worstMaculopathy == 'M1' || worstRetinopathy == 'R3S'  -> refer-hes            (null)
 *   anyUngradable                                          -> refer-slit-lamp      (null)
 *   worstRetinopathy == 'R2'                               -> surveillance-6-month (6)
 *   worstRetinopathy == 'R1'                               -> routine-12-month     (12)
 *   worstRetinopathy == 'R0' && lowRiskEligible            -> routine-24-month     (24)
 *   otherwise (R0, not low-risk eligible)                  -> routine-12-month     (12)
 * The routine outcomes need both eyes graded or marked ungradable; until then the
 * pathway is '' and a pathway already reached is provisional.
 */
export function calculateGrade(data: AssessmentData): GradingResult {
  const timestamp = new Date().toISOString();
  const ctx = deriveContext(data);

  // No rule wins while a grade is missing and nothing found so far needs action.
  let winner: ClassificationRule | undefined;
  for (const rule of classificationRules) {
    try {
      if (rule.evaluate(ctx)) {
        winner = rule;
        break;
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`Diabetes-eye-screening rule ${rule.id} evaluation failed:`, e);
    }
  }

  const status = computeStatus(data);

  const firedRules: FiredRule[] = winner
    ? [
        {
          id: winner.id,
          stage: winner.stage,
          category: winner.category,
          description: winner.description
        }
      ]
    : [];

  const recallPathway = winner?.outcome ?? '';
  const provisional =
    status === 'incomplete' && recallPathway !== '' && recallPathway !== 'refer-hes-urgent';

  return {
    rightEyeGrade: data.rightEye,
    leftEyeGrade: data.leftEye,
    worstRetinopathy: ctx.worstRetinopathy,
    worstMaculopathy: ctx.worstMaculopathy,
    anyUngradable: ctx.anyUngradable,
    recallPathway,
    recallIntervalMonths: winner?.intervalMonths ?? null,
    // A missing grade could still call for a referral.
    referral: provisional && winner?.referral === 'none' ? '' : (winner?.referral ?? ''),
    provisional,
    status,
    firedRules,
    flaggedIssues: detectFlaggedIssues(data, { status }),
    timestamp
  };
}

import type { AssessmentData, FiredRule, FootExam, GradingResult, Risk, Status } from './types';
import { RISK_SEVERITY, deriveContext, missingFootItems, reviewRules } from './podiatry-rules';
import { detectFlaggedIssues } from './flagged-issues';

// Diabetes-podiatry-assessment grader. Pure functions: take an
// `AssessmentData` object, classify each foot, derive the overall risk
// category, apply the gated first-match review-pathway cascade in
// `reviewRules`, and return the per-foot and overall risk, the review
// pathway, referral, review interval, a completeness status, and the audit
// trail of the winning rule.
//
// Classification algorithm (spec §4): per-foot risk-factor count then
// worst-foot with overrides.
//   perFootRisk(foot) — active ulcer / suspected Charcot -> active-urgent;
//     previous ulcer / amputation -> at least high; otherwise the
//     NICE NG19 table; '' while the examination is unfinished and no
//     raised risk is found.
//   overallRisk — the worse of the two feet, raised to at least high by
//     renal replacement therapy.
//   reviewPathway — urgent-mdt-referral (active-urgent), high-risk-review
//     (high; 1 month with an ulcer/amputation history, else 2 months),
//     moderate-risk-review (moderate; 6 months), annual-review (low; 12
//     months).
//
// This is a result-classification outcome, not a numeric score.

/** True when every finding of one foot that the risk table uses is recorded. */
export function footComplete(foot: FootExam): boolean {
  return missingFootItems(foot).length === 0;
}

/**
 * Completeness status: complete when both feet are fully examined and renal
 * replacement therapy is answered.
 */
export function computeStatus(d: AssessmentData): Status {
  return footComplete(d.rightFoot) &&
    footComplete(d.leftFoot) &&
    d.riskFactors.onRenalReplacementTherapy !== ''
    ? 'complete'
    : 'incomplete';
}

/**
 * Overall risk: the worse of the two feet, raised to at least 'high' by
 * renal replacement therapy.
 */
export function computeOverallRisk(ctx: ReturnType<typeof deriveContext>): Risk {
  if (ctx.onRenalReplacementTherapy && RISK_SEVERITY[ctx.worstFootRisk] < RISK_SEVERITY['high']) {
    return 'high';
  }
  return ctx.worstFootRisk;
}

/**
 * Pure function: compute the full diabetes-podiatry-assessment
 * classification for the supplied assessment data.
 */
export function calculateGrade(data: AssessmentData): GradingResult {
  const timestamp = new Date().toISOString();
  const ctx = deriveContext(data);
  const status = computeStatus(data);
  const worstRisk = computeOverallRisk(ctx);
  // Renal replacement therapy alone means high risk, so low also needs its answer.
  const overallRisk: Risk = worstRisk === 'low' && status === 'incomplete' ? '' : worstRisk;

  if (overallRisk === '') {
    return {
      rightFootRisk: ctx.rightFootRisk,
      leftFootRisk: ctx.leftFootRisk,
      overallRisk,
      provisional: false,
      reviewPathway: '',
      reviewIntervalMonths: null,
      referral: '',
      status,
      firedRules: [],
      flaggedIssues: detectFlaggedIssues(data, { status, overallRisk }),
      timestamp
    };
  }

  let winner = reviewRules[reviewRules.length - 1];
  for (const rule of reviewRules) {
    try {
      if (rule.evaluate(ctx)) {
        winner = rule;
        break;
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`Diabetes-podiatry-assessment rule ${rule.id} evaluation failed:`, e);
    }
  }

  const firedRules: FiredRule[] = [
    {
      id: winner.id,
      stage: winner.stage,
      category: winner.category,
      description: winner.description
    }
  ];

  const result: GradingResult = {
    rightFootRisk: ctx.rightFootRisk,
    leftFootRisk: ctx.leftFootRisk,
    overallRisk,
    // Active-urgent is the top category, so nothing unanswered can raise it.
    provisional: status === 'incomplete' && overallRisk !== 'active-urgent',
    reviewPathway: winner.reviewPathway,
    reviewIntervalMonths: winner.intervalMonths,
    referral: winner.referral,
    status,
    firedRules,
    flaggedIssues: [],
    timestamp
  };

  result.flaggedIssues = detectFlaggedIssues(data, { status, overallRisk });

  return result;
}

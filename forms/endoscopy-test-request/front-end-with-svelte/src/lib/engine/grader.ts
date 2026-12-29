import type {
  EndoscopyRequest,
  GradingResult,
  Recommendation,
  AppropriatenessBand,
  FiredRule
} from './types';
import { gradeAppropriateness } from './appropriateness-rules';
import { gradeTriage } from './triage-rules';
import { gradeCompleteness } from './completeness-rules';
import { gradeRisk } from './risk-rules';
import { detectFlags } from './flagged-issues';
import { screenAction, screenBand, unansweredFlag, unansweredQuestions } from './unanswered';

/** Human-readable label for an overall recommendation. */
export const RECOMMENDATION_LABELS: Record<string, string> = {
  accept: 'Accept and book',
  'query-referrer': 'Query the referrer',
  redirect: 'Redirect to a more suitable procedure',
  reject: 'Reject'
};

/**
 * Pure four-axis vetting engine for a GI endoscopy procedure request.
 *
 * Computes:
 * - Axis A: appropriateness 1–9 + band (usually-appropriate / may-be-appropriate
 *   / usually-not-appropriate) by indication × procedure.
 * - Axis B: cancer-pathway urgency / triage tier (routine / urgent /
 *   two-week-wait / emergency) + target timeframe + two-week-wait eligibility.
 * - Axis C: request completeness percent (0–100, weighted).
 * - Axis D: pre-procedure risk (local bleeding and comorbidity points + BSG/ESGE
 *   anticoagulant stratification) → low / moderate / high band + anticoag action.
 *
 * Plus an overall recommendation, the fired-rule audit trail, and safety flags.
 *
 * Invariant: an acute red-flag (active GI bleeding) auto-escalates the triage
 * tier to emergency; NICE NG12 / DG56 suspected-cancer criteria escalate to
 * two-week-wait, regardless of the requested urgency. The least-alarming band is
 * only chosen when no rule fires.
 *
 * No side effects, no network calls, no I/O.
 */
export function calculateGrade(request: EndoscopyRequest): GradingResult {
  const firedRules: FiredRule[] = [];

  // Axis A — appropriateness.
  const appr = gradeAppropriateness(request);
  firedRules.push(...appr.firedRules);

  // Axis B — cancer-pathway urgency.
  const urgency = gradeTriage(request);
  firedRules.push(...urgency.firedRules);

  // Axis C — completeness.
  const completeness = gradeCompleteness(request);
  firedRules.push(...completeness.firedRules);

  // Axis D — pre-procedure risk.
  const risk = gradeRisk(request);
  const missing = unansweredQuestions(request);
  const screen = screenBand(risk.riskBand, risk.firedRules, missing);
  firedRules.push(...screen.firedRules);

  const derived = deriveRecommendation(appr.appropriatenessBand, completeness.completenessPercent);
  // An unanswered safety question or missing booking detail is the referrer's to answer.
  const unscored = appr.appropriatenessBand === '';
  const recommendation =
    derived === 'accept' && (missing.length > 0 || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(request, {
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale,
    riskBand: screen.band
  });
  if (missing.length > 0) flags.push(unansweredFlag(missing));
  if (completeness.firedRules.length > 0) {
    const missingLabels = completeness.firedRules.map((m) =>
      m.description.replace(/^Missing /, '').replace(/\.$/, '')
    );
    flags.push({
      flagId: 'F-INCOMPLETE-REQUEST-001',
      category: 'other',
      priority: 'medium',
      description: `Mandatory booking details missing: ${missingLabels.join('; ')}.`,
      suggestedAction:
        'Query the referrer for the missing mandatory booking details before accepting the request.'
    });
  }

  return {
    appropriatenessScore: appr.appropriatenessScore,
    appropriatenessBand: appr.appropriatenessBand,
    triageTier: urgency.triageTier,
    targetTimeframe: urgency.targetTimeframe,
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale,
    completenessPercent: completeness.completenessPercent,
    bleedingPoints: risk.bleedingPoints,
    comorbidityPoints: risk.comorbidityPoints,
    riskBand: screen.band,
    provisional: screen.provisional,
    anticoagulantAction: screenAction(request, risk.anticoagulantAction, missing),
    recommendation,
    recommendationLabel: RECOMMENDATION_LABELS[recommendation] ?? recommendation,
    firedRules,
    flags,
    gradedAt: new Date().toISOString()
  };
}

/**
 * Derive an overall recommendation for the endoscopy vetting desk from the
 * four axes. Least-alarming wins only when nothing escalates.
 */
function deriveRecommendation(
  appropriatenessBand: AppropriatenessBand,
  completenessPercent: number
): Recommendation {
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (completenessPercent < 100) return 'query-referrer';
  return 'accept';
}

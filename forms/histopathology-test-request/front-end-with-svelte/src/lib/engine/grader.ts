import type {
  HistopathologyRequest,
  GradingResult,
  Recommendation,
  AppropriatenessBand,
  SpecimenQualityBand,
  FiredRule
} from './types';
import { scoreAppropriateness } from './appropriateness-rules';
import { scoreSpecimenQuality } from './specimen-rules';
import { scoreCompleteness } from './completeness-rules';
import { scoreTriage } from './triage-rules';
import { detectFlags } from './flagged-issues';
import { screenBand, unansweredFlag, unansweredQuestions } from './unanswered';

/** Human-readable labels for the overall recommendation. */
export const RECOMMENDATION_LABELS: Record<string, string> = {
  accept: 'Accept and process',
  'query-referrer': 'Query the referrer',
  redirect: 'Redirect to a more suitable test',
  reject: 'Reject'
};

/**
 * Derive an overall recommendation for the pathology vetting desk from the four
 * axes. Least-alarming wins only when nothing escalates.
 */
export function deriveRecommendation(
  appropriatenessBand: AppropriatenessBand,
  specimenQualityBand: SpecimenQualityBand,
  completenessPercent: number
): Recommendation {
  if (specimenQualityBand === 'reject-risk') return 'query-referrer';
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (completenessPercent < 50) return 'query-referrer';
  return 'accept';
}

/**
 * Pure four-axis vetting engine for a tissue histopathology specimen request.
 *
 * Computes:
 * - Axis A: appropriateness 1–9 score + band (RCPath cancer datasets / tissue
 *   pathways).
 * - Axis B: specimen quality (ok / caution / reject-risk).
 * - Axis C: request completeness percent (0–100, weighted).
 * - Axis D: urgency triage tier (routine / urgent / two-week-wait) + target
 *   timeframe; a frozen section is immediate.
 *
 * Plus an overall recommendation, the fired-rule audit trail, and safety flags.
 * No side effects, no network calls, no I/O.
 */
export function calculateGrade(data: HistopathologyRequest): GradingResult {
  const firedRules: FiredRule[] = [];

  // Axis A — appropriateness.
  const appr = scoreAppropriateness(data.indication.primaryIndication, data.specimen.specimenType);
  if (appr.firedRule) firedRules.push(appr.firedRule);

  // Axis B — specimen quality.
  const specimen = scoreSpecimenQuality(data);
  const missing = unansweredQuestions(data);
  const screen = screenBand(specimen.band, specimen.firedRules, missing);
  for (const r of screen.firedRules) firedRules.push(r);

  // Axis C — completeness.
  const completeness = scoreCompleteness(data);
  for (const m of completeness.missing) firedRules.push(m);

  // Axis D — urgency triage.
  const triage = scoreTriage(data);
  for (const r of triage.firedRules) firedRules.push(r);

  const derived = deriveRecommendation(appr.band, screen.band, completeness.percent);
  // An unanswered question is the referrer's to answer, so nothing open is accepted.
  const open = screen.band === '' && missing.length > 0;
  const unscored = appr.band === '';
  const recommendation =
    derived === 'accept' && (open || screen.provisional || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(data, { specimenQualityBand: screen.band });
  if (missing.length > 0) flags.push(unansweredFlag(missing));

  return {
    appropriatenessScore: appr.score,
    appropriatenessBand: appr.band,
    specimenQualityBand: screen.band,
    provisional: screen.provisional,
    completenessPercent: completeness.percent,
    triageTier: triage.tier,
    targetTimeframe: triage.targetTimeframe,
    immediate: triage.immediate,
    recommendation,
    recommendationLabel: RECOMMENDATION_LABELS[recommendation] || recommendation,
    firedRules,
    flags,
    gradedAt: new Date().toISOString()
  };
}

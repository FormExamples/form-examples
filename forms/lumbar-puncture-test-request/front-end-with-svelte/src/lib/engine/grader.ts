import type {
  LumbarPunctureRequest,
  GradingResult,
  Recommendation,
  AppropriatenessBand,
  ContraindicationBand,
  FiredRule
} from './types';
import { scoreAppropriateness, scoreSafety, scoreCompleteness, scoreTriage } from './rules';
import { detectFlags } from './flagged-issues';
import { screenBand, unansweredFlag, unansweredQuestions } from './unanswered';

/**
 * Pure four-axis vetting engine for a lumbar puncture request.
 *
 * Computes:
 * - Axis A: appropriateness (1-9 score + usually-appropriate / may-be-appropriate /
 *   usually-not-appropriate band).
 * - Axis B: safety / contraindication (ok / caution / contraindicated).
 * - Axis C: request completeness percent (0–100, weighted).
 * - Axis D: triage priority (routine / urgent / emergency) + target timeframe.
 *
 * Plus an overall recommendation (accept / query-referrer / redirect / reject),
 * the fired-rule audit trail, and safety flags.
 *
 * Invariant: suspected meningitis and suspected subarachnoid haemorrhage
 * auto-escalate the triage tier to emergency. Suspected raised intracranial
 * pressure without a reassuring CT head drives the contraindication band.
 * The least-alarming band is only chosen when no rule fires.
 *
 * No side effects, no network calls, no I/O.
 */
export function calculateGrade(data: LumbarPunctureRequest): GradingResult {
  const firedRules: FiredRule[] = [];

  // Axis A — appropriateness.
  const appr = scoreAppropriateness(
    data.procedure.primaryIndication,
    data.procedure.procedureIntent
  );
  firedRules.push(appr.firedRule);

  // Axis B — safety / contraindication.
  const safety = scoreSafety(data);
  const missing = unansweredQuestions(data);
  const screen = screenBand(safety.band, safety.firedRules, missing);
  firedRules.push(...screen.firedRules);

  // Axis C — completeness.
  const completeness = scoreCompleteness(data);
  firedRules.push(...completeness.missing);

  // Axis D — triage.
  const triage = scoreTriage(data);
  firedRules.push(...triage.firedRules);

  const derived = deriveRecommendation(appr.band, screen.band, completeness.percent);
  // An unanswered question is the referrer's to answer, so nothing open is accepted.
  const open = screen.band === '' && missing.length > 0;
  const unscored = appr.band === '';
  const recommendation =
    derived === 'accept' && (open || screen.provisional || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(data);
  if (missing.length > 0) flags.push(unansweredFlag(missing));

  return {
    appropriatenessScore: appr.score,
    appropriatenessBand: appr.band,
    contraindicationBand: screen.band,
    provisional: screen.provisional,
    completenessPercent: completeness.percent,
    triageTier: triage.tier,
    targetTimeframe: triage.targetTimeframe,
    recommendation,
    firedRules,
    flags,
    gradedAt: new Date().toISOString()
  };
}

/**
 * Derive an overall recommendation for the vetting desk from the axes.
 * Least-alarming wins only when nothing escalates.
 */
export function deriveRecommendation(
  appropriatenessBand: AppropriatenessBand,
  contraindicationBand: ContraindicationBand,
  completenessPercent: number
): Recommendation {
  if (contraindicationBand === 'contraindicated') return 'reject';
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (contraindicationBand === 'caution') return 'query-referrer';
  if (completenessPercent < 100) return 'query-referrer';
  return 'accept';
}

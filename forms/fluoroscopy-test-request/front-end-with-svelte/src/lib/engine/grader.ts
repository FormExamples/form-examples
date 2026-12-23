import type {
  FluoroscopyRequest,
  GradingResult,
  Recommendation,
  AppropriatenessBand,
  SafetyBand,
  FiredRule
} from './types';
import { scoreAppropriateness } from './appropriateness-rules';
import { scoreRadiationDose } from './radiation-dose-rules';
import { scoreSafety } from './safety-rules';
import { scoreCompleteness } from './completeness-rules';
import { scoreTriage } from './triage-rules';
import { detectFlags } from './flagged-issues';
import { isBariumStudy } from './utils';
import { screenBand, unansweredFlag, unansweredQuestions } from './unanswered';

/**
 * Pure four-axis vetting engine for a fluoroscopy / contrast-study request.
 *
 * Computes:
 * - Axis A: appropriateness (1–9 score + usually-appropriate / may-be-appropriate /
 *   usually-not-appropriate) per ACR / RCR iRefer.
 * - Axis B: safety band (ok / caution / contraindicated) + radiation-dose band
 *   (low / moderate / high).
 * - Axis C: request completeness percent (0–100, weighted).
 * - Axis D: triage priority (routine / urgent / emergency) + target timeframe.
 *
 * Plus an overall recommendation, the fired-rule audit trail, and safety flags.
 *
 * Invariant: a safety contraindication (pregnancy with an ionising study; barium
 * chosen when perforation is suspected) forces a query-referrer / redirect
 * recommendation regardless of the other axes. The least-alarming band is only
 * chosen when no rule fires.
 *
 * No side effects, no network calls, no I/O.
 */
export function calculateGrade(data: FluoroscopyRequest): GradingResult {
  const firedRules: FiredRule[] = [];

  // Axis A — appropriateness.
  const appr = scoreAppropriateness(data.request.primaryIndication, data.request.studyType);
  if (appr.firedRule) firedRules.push(appr.firedRule);

  // Axis B — radiation dose.
  const dose = scoreRadiationDose(data.request.studyType);
  if (dose.firedRule) firedRules.push(dose.firedRule);

  // Axis B — safety band.
  const safety = scoreSafety(data);
  const missing = unansweredQuestions(data);
  const screen = screenBand(safety.band, safety.firedRules, missing);
  for (const r of screen.firedRules) firedRules.push(r);

  // Axis C — completeness.
  const completeness = scoreCompleteness(data);
  for (const m of completeness.missing) firedRules.push(m);

  // Axis D — triage.
  const triage = scoreTriage(data);
  for (const r of triage.firedRules) firedRules.push(r);

  const suspectedPerforationBarium =
    data.request.primaryIndication === 'suspected-perforation' &&
    isBariumStudy(data.request.studyType);

  const derived = deriveRecommendation(
    appr.band,
    screen.band,
    completeness.percent,
    suspectedPerforationBarium
  );
  // An unanswered question is the referrer's to answer, so nothing open is accepted.
  const open = screen.band === '' && missing.length > 0;
  const unscored = appr.band === '';
  const recommendation =
    derived === 'accept' && (open || screen.provisional || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(data, { radiationDoseBand: dose.band });
  if (missing.length > 0) flags.push(unansweredFlag(missing));

  return {
    appropriatenessScore: appr.score,
    appropriatenessBand: appr.band,
    safetyBand: screen.band,
    provisional: screen.provisional,
    radiationDoseBand: dose.band,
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
 * Derive an overall recommendation for the imaging vetting desk from the four
 * axes. A safety contraindication forces query-referrer / redirect regardless
 * of the other axes. Least-alarming wins only when nothing escalates.
 */
export function deriveRecommendation(
  appropriatenessBand: AppropriatenessBand,
  safetyBand: SafetyBand,
  completenessPercent: number,
  suspectedPerforationBarium: boolean
): Recommendation {
  if (safetyBand === 'contraindicated') {
    // Barium-vs-perforation has a clear safe redirect target.
    return suspectedPerforationBarium ? 'redirect' : 'query-referrer';
  }
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (completenessPercent < 50) return 'query-referrer';
  return 'accept';
}

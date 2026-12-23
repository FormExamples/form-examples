import type {
  NerveConductionStudyRequest,
  GradingResult,
  Recommendation,
  AppropriatenessBand,
  ProceduralRiskBand
} from './types';
import { gradeAppropriateness } from './appropriateness-rules';
import { gradeProceduralRisk } from './risk-rules';
import { gradeCompleteness } from './completeness-rules';
import { gradeTriage } from './triage-rules';
import { detectFlags } from './flagged-issues';
import { screenBand, unansweredFlag, unansweredQuestions } from './unanswered';

/**
 * Pure four-axis vetting engine for a nerve conduction study / EMG request.
 *
 * Computes:
 * - Axis A: appropriateness (1–9 ordinal + band) per AANEM / AAN practice
 *   parameters (indication × study-type match).
 * - Axis B: procedural risk (low / moderate / high) from needle EMG against
 *   anticoagulation / cardiac device.
 * - Axis C: request completeness percent (0–100, weighted).
 * - Axis D: triage priority (routine / urgent) + target timeframe.
 *
 * Plus an overall recommendation (accept / query-referrer / redirect / reject),
 * the fired-rule audit trail, and safety flags.
 *
 * Invariant: suspected motor neurone disease auto-escalates the triage tier to
 * urgent regardless of the other axes. Needle EMG against anticoagulation or a
 * cardiac device raises the procedural-risk band. The least-alarming band is
 * only chosen when no rule fires. No side effects, no network calls, no I/O.
 */
export function calculateGrade(request: NerveConductionStudyRequest): GradingResult {
  const firedRules = [];

  // Axis A — appropriateness.
  const a = gradeAppropriateness(request);
  firedRules.push(...a.firedRules);

  // Axis B — procedural risk.
  const b = gradeProceduralRisk(request);
  const missing = unansweredQuestions(request);
  const screen = screenBand(b.proceduralRiskBand, b.firedRules, missing);
  firedRules.push(...screen.firedRules);

  // Axis C — completeness.
  const c = gradeCompleteness(request);
  firedRules.push(...c.firedRules);

  // Axis D — triage.
  const d = gradeTriage(request);
  firedRules.push(...d.firedRules);

  const derived = deriveRecommendation(a.appropriatenessBand, screen.band, c.completenessPercent);
  // An unanswered question is the referrer's to answer, so nothing open is accepted.
  const open = screen.band === '' && missing.length > 0;
  const unscored = a.appropriatenessBand === '';
  const recommendation =
    derived === 'accept' && (open || screen.provisional || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(request);
  if (missing.length > 0) flags.push(unansweredFlag(missing));

  return {
    appropriatenessScore: a.appropriatenessScore,
    appropriatenessBand: a.appropriatenessBand,
    proceduralRiskBand: screen.band,
    provisional: screen.provisional,
    completenessPercent: c.completenessPercent,
    triageTier: d.triageTier,
    targetTimeframe: d.targetTimeframe,
    recommendation,
    firedRules,
    flags,
    gradedAt: new Date().toISOString()
  };
}

/**
 * Derive an overall recommendation for the neurophysiology vetting desk from the
 * four axes. Least-alarming wins only when nothing escalates.
 */
function deriveRecommendation(
  appropriatenessBand: AppropriatenessBand,
  proceduralRiskBand: ProceduralRiskBand,
  completenessPercent: number
): Recommendation {
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (completenessPercent < 50) return 'query-referrer';
  if (proceduralRiskBand === 'high') return 'query-referrer';
  return 'accept';
}

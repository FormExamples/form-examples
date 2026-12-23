import type {
  AppropriatenessBand,
  CardiologyRequest,
  FiredRule,
  GradingResult,
  Recommendation,
  SafetyBand,
  TriageTier
} from './types.js';
import { gradeAppropriateness } from './appropriateness-rules.js';
import { missingTriageItems } from './completeness.js';
import { gradeCompleteness } from './completeness-rules.js';
import { detectFlags } from './flagged-issues.js';
import { gradeSafety } from './safety-rules.js';
import { gradeTriage } from './triage-rules.js';

/**
 * What the vetting desk should do. A red flag or an emergency is always accepted onto
 * the urgent pathway, never held back by missing paperwork. The desk decides whether to
 * reject, so the engine never recommends it.
 */
export function deriveRecommendation(
  appropriateness: AppropriatenessBand,
  safety: SafetyBand,
  completenessPercent: number,
  triage: TriageTier
): Recommendation {
  if (safety === 'red-flag' || triage === 'emergency') return 'accept';
  if (appropriateness === 'usually-not-appropriate') return 'redirect';
  if (appropriateness !== 'usually-appropriate') return 'query-referrer';
  if (completenessPercent < 50 || safety === '' || triage === '') return 'query-referrer';
  return 'accept';
}

/** Four-axis vetting grade: appropriateness, safety, completeness and triage. */
export function calculateGrade(data: CardiologyRequest): GradingResult {
  const a = gradeAppropriateness(data.request.referralReason, data.request.requestedService);
  const b = gradeSafety(data);
  const c = gradeCompleteness(data);
  const d = gradeTriage(data);
  const firedRules: FiredRule[] = [
    ...a.firedRules,
    ...b.firedRules,
    ...c.firedRules,
    ...d.firedRules
  ];
  const missingItems = missingTriageItems(data);

  return {
    appropriatenessBand: a.band,
    safetyBand: b.band,
    completenessPercent: c.percent,
    triageTier: d.tier,
    targetTimeframe: d.targetTimeframe,
    recommendation: deriveRecommendation(a.band, b.band, c.percent, d.tier),
    // A raised band can still rise while a screening question is unanswered.
    provisional: missingItems.length > 0,
    missingItems,
    firedRules,
    flags: detectFlags(data)
  };
}

// Questions that the suitability band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { AbpmRequest, FiredRule, SafetyFlag, SuitabilityBand } from './types';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-SUIT-OK'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: AbpmRequest): string[] {
  const missing: string[] = [];
  if (isBlank(d.patient.bodyMassIndex)) missing.push('body mass index (cuff size)');
  if (!d.symptoms.screenComplete)
    missing.push('confirmation that the symptom and history questions were all asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: SuitabilityBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: SuitabilityBand; provisional: boolean; firedRules: FiredRule[] } {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'ok') return { band, provisional: band !== 'limited', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-SUIT-INCOMPLETE',
        axis: 'suitability',
        category: 'unanswered',
        description: `Suitability band withheld. Not answered: ${missing.join('; ')}.`
      }
    ]
  };
}

/** Names the unanswered questions, so that they can be answered before booking. */
export function unansweredFlag(missing: string[]): SafetyFlag {
  return {
    flagId: 'F-UNANSWERED-001',
    category: 'other',
    priority: 'medium',
    description: `The suitability band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

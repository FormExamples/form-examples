// Questions that the preparation and radiation safety band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { FiredRule, Flag, NuclearMedicineRequest, PrepSafetyBand } from './types';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-SAFETY-OK'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: NuclearMedicineRequest): string[] {
  const missing: string[] = [];
  if (isBlank(d.request.scanType)) missing.push('scan type');
  if (isBlank(d.safety.pregnancyStatus)) missing.push('pregnancy status');
  if (isBlank(d.safety.egfr)) missing.push('eGFR');
  if (!d.safety.screenComplete)
    missing.push('confirmation that the breastfeeding and recent-scan questions were all asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: PrepSafetyBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: PrepSafetyBand; provisional: boolean; firedRules: FiredRule[] } {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'ok') return { band, provisional: band !== 'contraindicated', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-SAFETY-INCOMPLETE',
        axis: 'safety',
        category: 'unanswered',
        description: `Preparation and radiation safety band withheld. Not answered: ${missing.join('; ')}.`
      }
    ]
  };
}

/** Names the unanswered questions, so that they can be answered before booking. */
export function unansweredFlag(missing: string[]): Flag {
  return {
    flagId: 'F-UNANSWERED-001',
    category: 'other',
    priority: 'high',
    description: `The preparation and radiation safety band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

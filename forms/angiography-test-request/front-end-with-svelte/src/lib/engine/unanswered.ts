// Questions that the contrast and radiation safety band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { FiredRule, Flag, RequestData, SafetyBand } from './types';
import { usesIonisingRadiation } from './utils';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-SAFETY-OK'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: RequestData): string[] {
  const missing: string[] = [];
  if (isBlank(d.request.angiographyType)) missing.push('angiography type');
  if (isBlank(d.contrast.contrastRequired) || d.contrast.contrastRequired === 'unknown')
    missing.push('whether contrast is required');
  if (d.contrast.contrastRequired === 'iodinated' && isBlank(d.contrast.egfr)) missing.push('eGFR');
  if (usesIonisingRadiation(d.request.angiographyType) && isBlank(d.pregnancy.pregnancyStatus))
    missing.push('pregnancy status');
  if (!d.bleeding.screenComplete)
    missing.push('confirmation that the contrast, metformin and bleeding questions were all asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: SafetyBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: SafetyBand; provisional: boolean; firedRules: FiredRule[] } {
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
        description: `Contrast and radiation safety band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The contrast and radiation safety band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

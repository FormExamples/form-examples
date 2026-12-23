// Questions that the pre-analytical band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { FiredRule, Flag, PreanalyticalBand, UrinalysisRequest } from './types';
import { countSelectedTests } from './utils';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-PREANALYTICAL-OK'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: UrinalysisRequest): string[] {
  const missing: string[] = [];
  if (countSelectedTests(d.tests) === 0) missing.push('tests requested');
  if (isBlank(d.specimen.specimenType)) missing.push('specimen type');
  if (isBlank(d.specimen.specimenCollected))
    missing.push('whether the specimen has been collected');
  if (!d.context.screenComplete)
    missing.push(
      'confirmation that the pregnancy, catheter and antibiotic questions were all asked'
    );
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: PreanalyticalBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: PreanalyticalBand; provisional: boolean; firedRules: FiredRule[] } {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'ok') return { band, provisional: band !== 'reject-risk', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-PREANALYTICAL-INCOMPLETE',
        axis: 'preanalytical',
        category: 'unanswered',
        description: `Pre-analytical band withheld. Not answered: ${missing.join('; ')}.`
      }
    ]
  };
}

/** Names the unanswered questions, so that they can be answered before booking. */
export function unansweredFlag(missing: string[]): Flag {
  return {
    flagId: 'F-UNANSWERED-001',
    category: 'other',
    priority: 'medium',
    description: `The pre-analytical band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

// Questions that the priority band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import { OSA_PATHWAY_INDICATIONS } from './appropriateness-rules';
import type { FiredRule, Flag, PriorityBand, SleepStudyRequest } from './types';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-PRIORITY-BASELINE'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: SleepStudyRequest): string[] {
  const missing: string[] = [];
  if (isBlank(d.scores.epworthScore)) missing.push('Epworth score');
  // STOP-BANG screens for obstructive sleep apnoea, so other indications do not need it.
  if (
    (isBlank(d.request.primaryIndication) ||
      OSA_PATHWAY_INDICATIONS.includes(d.request.primaryIndication)) &&
    isBlank(d.scores.stopBangScore)
  )
    missing.push('STOP-BANG score');
  if (!d.symptoms.screenComplete)
    missing.push(
      'confirmation that the symptom, driving and heart-disease questions were all asked'
    );
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: PriorityBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: PriorityBand; provisional: boolean; firedRules: FiredRule[] } {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'low') return { band, provisional: band !== 'high', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-PRIORITY-INCOMPLETE',
        axis: 'priority',
        category: 'unanswered',
        description: `Priority band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The priority band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

// Questions that the clinical-priority band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { EchoRequest, FiredRule, Flag, PriorityBand } from './types';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-PRIORITY-BASELINE'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: EchoRequest): string[] {
  const missing: string[] = [];
  if (isBlank(d.symptoms.nyhaClass)) missing.push('NYHA class');
  if (d.request.primaryIndication === 'heart-failure' && isBlank(d.investigations.bnpOrNtProbnp))
    missing.push('NT-proBNP');
  if (!d.redFlags.screenComplete)
    missing.push('confirmation that the symptom and red-flag questions were all asked');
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
        description: `Clinical-priority band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The clinical-priority band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

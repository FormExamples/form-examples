// Questions that the pre-procedure risk band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { BronchoscopyRequest, FiredRule, Flag, RiskBand } from './types';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-RISK-LOW'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: BronchoscopyRequest): string[] {
  const missing: string[] = [];
  if (isBlank(d.procedural.asaGrade)) missing.push('ASA grade');
  if (!d.procedural.screenComplete)
    missing.push(
      'confirmation that the bleeding-risk and procedural-risk questions were all asked'
    );
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: RiskBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: RiskBand; provisional: boolean; firedRules: FiredRule[] } {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'low') return { band, provisional: band !== 'high', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-RISK-INCOMPLETE',
        axis: 'risk',
        category: 'unanswered',
        description: `Pre-procedure risk band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The pre-procedure risk band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

/** The peri-procedure advice, which cannot say "none needed" while questions are open. */
export function screenAction(d: BronchoscopyRequest, action: string, missing: string[]): string {
  const raised = d.bleeding.takingAnticoagulant || d.bleeding.takingAntiplatelet;
  if (missing.length === 0 || raised) return action;
  return 'Not assessed. Answer the open questions before planning anticoagulant or antiplatelet treatment.';
}

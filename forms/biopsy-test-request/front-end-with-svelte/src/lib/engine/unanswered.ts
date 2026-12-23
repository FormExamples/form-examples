// Questions that the bleeding-risk band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { BiopsyRequestData, BleedingRiskBand, FiredRule, SafetyFlag } from './types';

// Superficial sites where SIR 2019 does not recommend routine INR or platelet
// screening. Lymph-node and soft-tissue sites can be deep, so they are not listed.
const LOW_BLEEDING_RISK_SITES: string[] = ['skin', 'breast', 'thyroid', 'bone-marrow'];

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-BLEED-BASELINE'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: BiopsyRequestData): string[] {
  const missing: string[] = [];
  if (!LOW_BLEEDING_RISK_SITES.includes(d.procedure.biopsySite) && isBlank(d.bleeding.inr))
    missing.push('INR');
  if (
    !LOW_BLEEDING_RISK_SITES.includes(d.procedure.biopsySite) &&
    isBlank(d.bleeding.plateletCount)
  )
    missing.push('platelet count');
  if (!d.bleeding.screenComplete)
    missing.push('confirmation that the bleeding-risk questions were all asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: BleedingRiskBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: BleedingRiskBand; provisional: boolean; firedRules: FiredRule[] } {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'low') return { band, provisional: band !== 'high', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-BLEED-INCOMPLETE',
        axis: 'bleeding-risk',
        category: 'unanswered',
        description: `Bleeding-risk band withheld. Not answered: ${missing.join('; ')}.`
      }
    ]
  };
}

/** Names the unanswered questions, so that they can be answered before booking. */
export function unansweredFlag(missing: string[]): SafetyFlag {
  return {
    flagId: 'F-UNANSWERED-001',
    category: 'other',
    priority: 'high',
    description: `The bleeding-risk band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

/** The peri-procedure advice, which cannot say "none needed" while questions are open. */
export function screenAction(band: BleedingRiskBand, action: string, missing: string[]): string {
  const raised = band !== '';
  if (missing.length === 0 || raised) return action;
  return 'Not assessed. Answer the open questions before planning anticoagulant or antiplatelet treatment.';
}

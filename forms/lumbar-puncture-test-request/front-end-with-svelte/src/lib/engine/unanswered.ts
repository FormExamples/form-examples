// Questions that the contraindication band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { ContraindicationBand, FiredRule, Flag, LumbarPunctureRequest } from './types';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-SAFETY-OK'];

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: LumbarPunctureRequest): string[] {
  const missing: string[] = [];
  if (!d.bleeding.screenComplete)
    missing.push('confirmation that the neurological and bleeding safety questions were all asked');
  if (d.bleeding.takingAnticoagulant && !String(d.bleeding.anticoagulantAgent || '').trim()) {
    missing.push('anticoagulant agent');
  }
  if (d.bleeding.takingAntiplatelet && !String(d.bleeding.antiplateletAgent || '').trim()) {
    missing.push('antiplatelet agent');
  }
  if (
    d.bleeding.inr !== null &&
    d.bleeding.inr !== undefined &&
    (!Number.isFinite(Number(d.bleeding.inr)) || Number(d.bleeding.inr) < 0)
  ) {
    missing.push('valid INR');
  }
  if (
    d.bleeding.plateletCount !== null &&
    d.bleeding.plateletCount !== undefined &&
    (!Number.isFinite(Number(d.bleeding.plateletCount)) || Number(d.bleeding.plateletCount) < 0)
  ) {
    missing.push('valid platelet count');
  }
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
export function screenBand(
  band: ContraindicationBand,
  firedRules: FiredRule[],
  missing: string[]
): { band: ContraindicationBand; provisional: boolean; firedRules: FiredRule[] } {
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
        description: `Contraindication band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The contraindication band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

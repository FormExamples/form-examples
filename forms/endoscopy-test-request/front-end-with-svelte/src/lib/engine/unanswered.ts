// Questions that the pre-procedure risk band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import type { EndoscopyRequest, FiredRule, Flag, RiskBand } from './types';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES: string[] = ['R-RISK-POINTS-LOW'];

function isBlank(v: unknown): boolean {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
export function unansweredQuestions(d: EndoscopyRequest): string[] {
  const missing: string[] = [];
  if (isBlank(d.request.requestedProcedure)) missing.push('requested procedure');
  if (
    (d.redFlags.redFlagGiBleeding || d.redFlags.redFlagAnaemia) &&
    isBlank(d.redFlags.haemoglobinGL)
  )
    missing.push('haemoglobin');
  if (d.medication.takingAnticoagulant && isBlank(d.medication.anticoagulantAgent))
    missing.push('anticoagulant agent');
  if (d.medication.takingAntiplatelet && isBlank(d.medication.antiplateletAgent))
    missing.push('antiplatelet agent');
  if (isBlank(d.comorbidities.cardiacNyhaClass)) missing.push('NYHA class');
  if (isBlank(d.comorbidities.asaGrade)) missing.push('ASA grade');
  if (!d.comorbidities.screenComplete)
    missing.push('confirmation that the red-flag, medicine and condition questions were all asked');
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
export function screenAction(d: EndoscopyRequest, action: string, missing: string[]): string {
  const raised =
    (d.medication.takingAnticoagulant && !isBlank(d.medication.anticoagulantAgent)) ||
    (d.medication.takingAntiplatelet && !isBlank(d.medication.antiplateletAgent));
  if (missing.length === 0 || raised) return action;
  return 'Not assessed. Answer the open questions before planning anticoagulant or antiplatelet treatment.';
}

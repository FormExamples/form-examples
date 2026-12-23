// Questions that the pre-analytical band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import { countSelectedPanels } from './types.js';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES = ['R-PREANALYTICAL-OK'];

function isBlank(v) {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
function unansweredQuestions(d) {
  const missing = [];
  if (countSelectedPanels(d.panels) === 0) missing.push('test panels');
  if (isBlank(d.preanalytical.specimenCollected)) missing.push('whether the specimen has been collected');
  if (!d.safety.screenComplete) missing.push('confirmation that the patient-safety questions were all asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
function screenBand(band, firedRules, missing) {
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
function unansweredFlag(missing) {
  return {
    flagId: 'F-UNANSWERED-001',
    category: 'other',
    priority: 'medium',
    description: `The pre-analytical band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

export { unansweredQuestions, screenBand, unansweredFlag };

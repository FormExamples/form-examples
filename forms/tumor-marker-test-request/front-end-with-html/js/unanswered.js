// Questions that the interpretation band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import { selectedMarkerFields } from './types.js';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES = ['R-INTERP-OK'];

function isBlank(v) {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
function unansweredQuestions(d) {
  const missing = [];
  if (selectedMarkerFields(d.markers).length === 0) missing.push('tumour markers requested');
  if (isBlank(d.context.primaryIndication)) missing.push('primary indication');
  if (!d.context.screenComplete) missing.push('confirmation that the treatment question was asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
function screenBand(band, firedRules, missing) {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'ok') return { band, provisional: band !== 'misuse-risk', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-INTERP-INCOMPLETE',
        axis: 'interpretation',
        category: 'unanswered',
        description: `Interpretation band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The interpretation band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

export { unansweredQuestions, screenBand, unansweredFlag };

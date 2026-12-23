// Questions that the safety band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

import { isIonisingStudy } from './types.js';

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES = ['R-SAFETY-OK'];

function isBlank(v) {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
function unansweredQuestions(d) {
  const missing = [];
  if (isBlank(d.request.studyType)) missing.push('study type');
  if (isBlank(d.request.primaryIndication)) missing.push('primary indication');
  if (isIonisingStudy(d.request.studyType) && isBlank(d.safety.pregnancyStatus)) missing.push('pregnancy status');
  if (!d.safety.screenComplete) missing.push('confirmation that the contrast-allergy, aspiration and diabetes questions were all asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
function screenBand(band, firedRules, missing) {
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
        description: `Safety band withheld. Not answered: ${missing.join('; ')}.`
      }
    ]
  };
}

/** Names the unanswered questions, so that they can be answered before booking. */
function unansweredFlag(missing) {
  return {
    flagId: 'F-UNANSWERED-001',
    category: 'other',
    priority: 'high',
    description: `The safety band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

export { unansweredQuestions, screenBand, unansweredFlag };

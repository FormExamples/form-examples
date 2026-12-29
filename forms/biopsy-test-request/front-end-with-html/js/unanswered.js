// Questions that the bleeding-risk band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

// Superficial sites where SIR 2019 does not recommend routine INR or platelet
// screening. Lymph-node and soft-tissue sites can be deep, so they are not listed.
const LOW_BLEEDING_RISK_SITES = ['skin', 'breast', 'thyroid', 'bone-marrow'];

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES = ['R-BLEED-BASELINE'];

function hasMeasurement(v) {
  if (typeof v === 'string' && v.trim() !== '') v = Number(v);
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

/** The unanswered questions, in plain words, in form order. */
function unansweredQuestions(d) {
  const missing = [];
  if (!LOW_BLEEDING_RISK_SITES.includes(d.procedure.biopsySite)) {
    if (!hasMeasurement(d.bleeding.inr)) missing.push('INR');
    if (!hasMeasurement(d.bleeding.plateletCount)) missing.push('platelet count');
  }
  if (d.bleeding.screenComplete !== true) missing.push('confirmation that the bleeding-risk questions were all asked');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
function screenBand(band, firedRules, missing) {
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
function unansweredFlag(missing) {
  return {
    flagId: 'F-UNANSWERED-001',
    category: 'other',
    priority: 'high',
    description: `The bleeding-risk band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

/** The peri-procedure advice, which cannot say "none needed" while questions are open. */
function screenAction(band, action, missing) {
  const raised = band !== '';
  if (missing.length === 0 || raised) return action;
  return 'Not assessed. Answer the open questions before planning anticoagulant or antiplatelet treatment.';
}

export { hasMeasurement, unansweredQuestions, screenBand, unansweredFlag, screenAction };

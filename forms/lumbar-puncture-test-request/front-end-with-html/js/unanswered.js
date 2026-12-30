// Questions that the contraindication band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES = ['R-SAFETY-OK'];

/** The unanswered questions, in plain words, in form order. */
function unansweredQuestions(d) {
  const missing = [];
  if (!d.bleeding.screenComplete) missing.push('confirmation that the neurological and bleeding safety questions were all asked');
  if (d.bleeding.takingAnticoagulant && !String(d.bleeding.anticoagulantAgent || '').trim()) {
    missing.push('anticoagulant agent');
  }
  if (d.bleeding.takingAntiplatelet && !String(d.bleeding.antiplateletAgent || '').trim()) {
    missing.push('antiplatelet agent');
  }
  if (
    d.bleeding.inr !== null &&
    d.bleeding.inr !== undefined &&
    d.bleeding.inr !== '' &&
    (!Number.isFinite(Number(d.bleeding.inr)) || Number(d.bleeding.inr) < 0)
  ) {
    missing.push('valid INR');
  }
  if (
    d.bleeding.plateletCount !== null &&
    d.bleeding.plateletCount !== undefined &&
    d.bleeding.plateletCount !== '' &&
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
        description: `Contraindication band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The contraindication band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

export { unansweredQuestions, screenBand, unansweredFlag };

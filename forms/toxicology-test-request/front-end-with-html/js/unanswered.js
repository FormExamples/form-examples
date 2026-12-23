// Questions that the timing band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES = ['R-TIMING-OK'];

function isBlank(v) {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
function unansweredQuestions(d) {
  const missing = [];
  if (!Object.values(d.assays).some((v) => v === true)) missing.push('assays requested');
  if (isBlank(d.clinical.timeSinceIngestionHours)) missing.push('time since ingestion');
  return missing;
}

/**
 * Withhold the lowest band while a question is unanswered. A band that the answers
 * already raise is shown at once, as the least it can be (provisional).
 */
function screenBand(band, firedRules, missing) {
  if (missing.length === 0) return { band, provisional: false, firedRules };
  if (band !== 'ok') return { band, provisional: band !== 'invalid', firedRules };
  return {
    band: '',
    provisional: false,
    firedRules: [
      ...firedRules.filter((r) => !LOWEST_RULES.includes(r.ruleId)),
      {
        ruleId: 'R-TIMING-INCOMPLETE',
        axis: 'timing',
        category: 'unanswered',
        description: `Timing band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The timing band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Ask the referrer for these answers. Do not hold back a stat sample while waiting.'
  };
}

export { unansweredQuestions, screenBand, unansweredFlag };

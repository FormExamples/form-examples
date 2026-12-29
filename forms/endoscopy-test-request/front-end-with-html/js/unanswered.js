// Questions that the pre-procedure risk band depends on, and what may be shown while any
// of them is unanswered. A question nobody answered is not a pass, so the lowest
// band is withheld until all are answered. See spec/index.md, "Unanswered questions".

/** The rules that say nothing raised the band. They must not appear while it is withheld. */
const LOWEST_RULES = ['R-RISK-POINTS-LOW'];

function isBlank(v) {
  return v === '' || v === null || v === undefined;
}

/** The unanswered questions, in plain words, in form order. */
function unansweredQuestions(d) {
  const missing = [];
  if (isBlank(d.request.requestedProcedure)) missing.push('requested procedure');
  if ((d.redFlags.redFlagGiBleeding || d.redFlags.redFlagAnaemia) && isBlank(d.redFlags.haemoglobinGL)) missing.push('haemoglobin');
  if (d.medication.takingAnticoagulant && isBlank(d.medication.anticoagulantAgent)) missing.push('anticoagulant agent');
  if (d.medication.takingAntiplatelet && isBlank(d.medication.antiplateletAgent)) missing.push('antiplatelet agent');
  if (isBlank(d.comorbidities.cardiacNyhaClass)) missing.push('NYHA class');
  if (isBlank(d.comorbidities.asaGrade)) missing.push('ASA grade');
  if (!d.comorbidities.screenComplete) missing.push('confirmation that the red-flag, medicine and condition questions were all asked');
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
        ruleId: 'R-RISK-INCOMPLETE',
        axis: 'risk',
        category: 'unanswered',
        description: `Pre-procedure risk band withheld. Not answered: ${missing.join('; ')}.`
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
    description: `The pre-procedure risk band depends on questions not yet answered: ${missing.join('; ')}.`,
    suggestedAction: 'Answer these questions before the request is accepted.'
  };
}

/** The peri-procedure advice, which cannot say "none needed" while questions are open. */
function screenAction(d, action, missing) {
  const raised = (d.medication.takingAnticoagulant && !isBlank(d.medication.anticoagulantAgent)) ||
    (d.medication.takingAntiplatelet && !isBlank(d.medication.antiplateletAgent));
  if (missing.length === 0 || raised) return action;
  return 'Not assessed. Answer the open questions before planning anticoagulant or antiplatelet treatment.';
}

export { unansweredQuestions, screenBand, unansweredFlag, screenAction };

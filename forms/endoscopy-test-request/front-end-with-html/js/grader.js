import { detectFlags } from './flags.js';
import { scoreAppropriateness, scoreCompleteness, scoreRisk, scoreUrgency } from './rules.js';
import { screenAction, screenBand, unansweredFlag, unansweredQuestions } from './unanswered.js';

// Four-axis grader for the Endoscopy Test Request.
//
// Composes the rule sets in rules.js and the safety flags in flags.js into a
// single pure, deterministic grading result. The public entry point is
// `calculateGrade(data)`. The output shape and rule / flag IDs are identical
// across every front-end and the back-end. The grade columns mirror SQL
// migration 05.

/**
 * Derive an overall recommendation for the endoscopy vetting desk from the
 * four axes. Least-alarming wins only when nothing escalates.
 */
function deriveRecommendation(appropriatenessBand, completenessPercent, riskBand) {
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (completenessPercent < 100) return 'query-referrer';
  return 'accept';
}

const RECOMMENDATION_LABELS = {
  'accept': 'Accept and book',
  'query-referrer': 'Query the referrer',
  'redirect': 'Redirect to a more suitable procedure',
  'reject': 'Reject'
};

/**
 * Public entry point. Pure and deterministic.
 *
 * @param {object} data - the request data model from emptyRequest()
 * @returns {{
 *   appropriatenessScore:number,
 *   appropriatenessBand:string,
 *   triageTier:string,
 *   targetTimeframe:string,
 *   twoWeekWaitEligible:boolean,
 *   twoWeekWaitRationale:string,
 *   completenessPercent:number,
 *   bleedingPoints:number,
 *   comorbidityPoints:number,
 *   riskBand:string,
 *   anticoagulantAction:string,
 *   recommendation:string,
 *   recommendationLabel:string,
 *   firedRules:object[],
 *   flags:object[]
 * }}
 */
function calculateGrade(data) {
  const firedRules = [];

  // Axis A — appropriateness.
  const appr = scoreAppropriateness(
    data.request.primaryIndication,
    data.request.requestedProcedure
  );
  if (appr.firedRule) firedRules.push(appr.firedRule);

  // Axis B — cancer-pathway urgency.
  const urgency = scoreUrgency(data);
  for (const r of urgency.firedRules) firedRules.push(r);

  // Axis C — completeness.
  const completeness = scoreCompleteness(data);
  for (const m of completeness.missing) firedRules.push(m);

  // Axis D — pre-procedure risk.
  const risk = scoreRisk(data);
  const missing = unansweredQuestions(data);
  const screen = screenBand(risk.riskBand, risk.firedRules, missing);
  for (const r of screen.firedRules) firedRules.push(r);

  const derived = deriveRecommendation(
    appr.band,
    completeness.percent,
    screen.band
  );
  // An unanswered safety question or missing booking detail is the referrer's to answer.
  const unscored = appr.band === '';
  const recommendation =
    derived === 'accept' && (missing.length > 0 || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(data, {
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale,
    riskBand: screen.band
  });
  if (missing.length > 0) flags.push(unansweredFlag(missing));
  if (completeness.missing.length > 0) {
    const missingLabels = completeness.missing.map((m) =>
      m.description.replace(/^Missing /, '').replace(/\.$/, '')
    );
    flags.push({
      flagId: 'F-INCOMPLETE-REQUEST-001',
      category: 'other',
      priority: 'medium',
      description: `Mandatory booking details missing: ${missingLabels.join('; ')}.`,
      suggestedAction: 'Query the referrer for the missing mandatory booking details before accepting the request.'
    });
  }

  return {
    appropriatenessScore: appr.score,
    appropriatenessBand: appr.band,
    triageTier: urgency.tier,
    targetTimeframe: urgency.targetTimeframe,
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale,
    completenessPercent: completeness.percent,
    bleedingPoints: risk.bleedingPoints,
    comorbidityPoints: risk.comorbidityPoints,
    riskBand: screen.band,
    provisional: screen.provisional,
    anticoagulantAction: screenAction(data, risk.anticoagulantAction, missing),
    recommendation,
    recommendationLabel: RECOMMENDATION_LABELS[recommendation] || recommendation,
    firedRules,
    flags
  };
}

export { calculateGrade, deriveRecommendation, RECOMMENDATION_LABELS };
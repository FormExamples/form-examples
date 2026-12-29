import { detectFlags } from './flags.js';
import { scoreAppropriateness, scoreCompleteness, scoreRisk, scoreUrgency } from './rules.js';

// Four-axis grader for the Colonoscopy Test Request.
//
// Composes the rule sets in rules.js and the safety flags in flags.js into a
// single pure, deterministic grading result. The public entry point is
// `calculateGrade(data)`. The output shape and rule / flag IDs are identical
// across every front-end and the back-end.

/**
 * Derive an overall recommendation for the endoscopy vetting desk from the
 * four axes. Least-alarming wins only when nothing escalates.
 */
function deriveRecommendation(appropriatenessBand, completenessPercent, riskBand, complete = completenessPercent === 100) {
  if (riskBand === 'high') return 'redirect';
  if (appropriatenessBand === 'usually-not-appropriate' || !complete || !riskBand) return 'query-referrer';
  return 'accept';
}

const RECOMMENDATION_LABELS = {
  'accept': 'Accept and book',
  'query-referrer': 'Query the referrer',
  'redirect': 'Redirect / review before booking',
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
    data.request.procedure
  );
  if (appr.firedRule) firedRules.push(appr.firedRule);

  // Axis B — cancer-pathway urgency.
  const completeness = scoreCompleteness(data);
  const complete = completeness.review.length === 0;
  const urgency = scoreUrgency(data, complete);
  for (const r of urgency.firedRules) firedRules.push(r);

  // Axis C — completeness.
  for (const m of completeness.missing) firedRules.push(m);

  // Axis D — pre-procedure risk.
  const risk = scoreRisk(data, complete);
  for (const r of risk.firedRules) firedRules.push(r);

  const recommendation = deriveRecommendation(
    appr.band,
    completeness.percent,
    risk.band,
    complete
  );

  const flags = detectFlags(data, {
    review: completeness.review,
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale
  });

  return {
    appropriatenessScore: appr.score,
    appropriatenessBand: appr.band,
    triageTier: urgency.tier,
    targetTimeframe: urgency.targetTimeframe,
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale,
    completenessPercent: completeness.percent,
    riskBand: risk.band,
    anticoagulantAction: risk.anticoagulantAction,
    recommendation,
    recommendationLabel: RECOMMENDATION_LABELS[recommendation] || recommendation,
    firedRules,
    flags
  };
}

export { calculateGrade, deriveRecommendation, RECOMMENDATION_LABELS };

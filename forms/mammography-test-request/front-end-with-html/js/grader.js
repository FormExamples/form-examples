import { detectFlags } from './flags.js';
import { scoreAppropriateness, scoreCompleteness, scorePriority, scoreUrgency } from './rules.js';
import { screenBand, unansweredFlag, unansweredQuestions } from './unanswered.js';

// Four-axis grader for the Mammography Test Request.
//
// Composes the rule sets in rules.js and the safety flags in flags.js into a
// single pure, deterministic grading result. The public entry point is
// `calculateGrade(data)`. The output shape and rule / flag IDs are identical
// across every front-end and the back-end, and map onto the
// mammography_test_request_grade SQL columns.

/**
 * Derive an overall vetting recommendation from the four axes. Least-alarming
 * wins only when nothing escalates.
 */
function deriveRecommendation(appropriatenessBand, completenessPercent, twoWeekWaitEligible) {
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (completenessPercent < 50) return 'query-referrer';
  return 'accept';
}

const RECOMMENDATION_LABELS = {
  'accept': 'Accept and book',
  'query-referrer': 'Query the referrer',
  'redirect': 'Redirect to a more suitable examination',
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
 *   priorityBand:string,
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
    data.request.examType
  );
  if (appr.firedRule) firedRules.push(appr.firedRule);

  // Axis B — cancer-pathway urgency.
  const urgency = scoreUrgency(data);
  for (const r of urgency.firedRules) firedRules.push(r);

  // Axis C — completeness.
  const completeness = scoreCompleteness(data);
  for (const m of completeness.missing) firedRules.push(m);

  // Axis D — clinical priority.
  const priority = scorePriority(data);
  const missing = unansweredQuestions(data);
  const screen = screenBand(priority.band, priority.firedRules, missing);
  for (const r of screen.firedRules) firedRules.push(r);

  const derived = deriveRecommendation(
    appr.band,
    completeness.percent,
    urgency.twoWeekWaitEligible
  );
  // An unanswered question is the referrer's to answer, so nothing open is accepted.
  const open = screen.band === '' && missing.length > 0;
  const unscored = appr.band === '';
  const recommendation =
    derived === 'accept' && (open || screen.provisional || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(data, {
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale
  });
  if (missing.length > 0) flags.push(unansweredFlag(missing));

  return {
    appropriatenessScore: appr.score,
    appropriatenessBand: appr.band,
    triageTier: urgency.tier,
    targetTimeframe: urgency.targetTimeframe,
    twoWeekWaitEligible: urgency.twoWeekWaitEligible,
    twoWeekWaitRationale: urgency.twoWeekWaitRationale,
    completenessPercent: completeness.percent,
    priorityBand: screen.band,
    provisional: screen.provisional,
    recommendation,
    recommendationLabel: RECOMMENDATION_LABELS[recommendation] || recommendation,
    firedRules,
    flags
  };
}

export { calculateGrade, deriveRecommendation, RECOMMENDATION_LABELS };

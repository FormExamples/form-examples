import { detectFlags } from './flags.js';
import { radiationDoseBand, scoreAppropriateness, scoreCompleteness, scorePrepSafety, scoreTriage } from './rules.js';
import { screenBand, unansweredFlag, unansweredQuestions } from './unanswered.js';

// Four-axis grader for the Nuclear Medicine Test Request.
//
// Composes the rule sets in rules.js and the safety flags in flags.js into a
// single pure, deterministic grading result. The public entry point is
// `calculateGrade(data)`. The output shape and rule / flag IDs are identical
// across every front-end and the back-end.

/**
 * Derive an overall recommendation for the imaging vetting desk from the four
 * axes. Least-alarming wins only when nothing escalates.
 */
function deriveRecommendation(appropriatenessBand, prepSafetyBand, completenessPercent) {
  if (prepSafetyBand === 'contraindicated') return 'reject';
  if (appropriatenessBand === 'usually-not-appropriate') return 'query-referrer';
  if (completenessPercent < 50) return 'query-referrer';
  if (prepSafetyBand === 'caution') return 'redirect';
  return 'accept';
}

const RECOMMENDATION_LABELS = {
  'accept': 'Accept and book',
  'query-referrer': 'Query the referrer',
  'redirect': 'Accept with safety caution',
  'reject': 'Reject'
};

/**
 * Public entry point. Pure and deterministic.
 *
 * @param {object} data - the request data model from emptyRequest()
 * @returns {{
 *   appropriatenessScore:number,
 *   appropriatenessBand:string,
 *   prepSafetyBand:string,
 *   radiationDoseBand:string,
 *   completenessPercent:number,
 *   triageTier:string,
 *   targetTimeframe:string,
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
    data.request.scanType
  );
  if (appr.firedRule) firedRules.push(appr.firedRule);

  // Axis B — radiation dose + preparation / radiation safety.
  const dose = radiationDoseBand(data.request.scanType);
  if (dose.firedRule) firedRules.push(dose.firedRule);
  const prep = scorePrepSafety(data, dose.band);
  const missing = unansweredQuestions(data);
  const screen = screenBand(prep.band, prep.firedRules, missing);
  for (const r of screen.firedRules) firedRules.push(r);

  // Axis C — completeness.
  const completeness = scoreCompleteness(data);
  for (const m of completeness.missing) firedRules.push(m);

  // Axis D — triage.
  const triage = scoreTriage(data);
  for (const r of triage.firedRules) firedRules.push(r);

  const derived = deriveRecommendation(
    appr.band,
    screen.band,
    completeness.percent
  );
  // An unanswered question is the referrer's to answer, so nothing open is accepted.
  const open = screen.band === '' && missing.length > 0;
  const unscored = appr.band === '';
  const recommendation =
    (derived === 'accept' || derived === 'redirect') && (open || screen.provisional || unscored) ? 'query-referrer' : derived;

  const flags = detectFlags(data, {
    radiationDoseBand: dose.band
  });
  if (missing.length > 0) flags.push(unansweredFlag(missing));

  return {
    appropriatenessScore: appr.score,
    appropriatenessBand: appr.band,
    prepSafetyBand: screen.band,
    provisional: screen.provisional,
    radiationDoseBand: dose.band,
    completenessPercent: completeness.percent,
    triageTier: triage.tier,
    targetTimeframe: triage.targetTimeframe,
    recommendation,
    recommendationLabel: RECOMMENDATION_LABELS[recommendation] || recommendation,
    firedRules,
    flags
  };
}

export { calculateGrade, deriveRecommendation, RECOMMENDATION_LABELS };

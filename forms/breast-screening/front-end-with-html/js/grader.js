import { deriveEligibility, outcomeRules } from './rules.js';

// Breast-screening grader. Pure functions: take a `ScreeningData` object, derive
// the eligibility status, then walk the ordered `outcomeRules` and take the
// FIRST match to fix the screening outcome and outcome band. This is a
// result-classification, not a numeric score.
//
// Classification algorithm (spec §4):
//   eligibilityStatus = deriveEligibility(d)   // symptomatic → higher-risk → age → eligible
//   For the outcome, in order:
//     symptomatic == 'yes'                          → symptomatic-pathway-referral / referral
//     readingOutcome == 'technical-repeat'          → technical-repeat / repeat
//     readingOutcome == 'normal-routine-recall'     → routine-recall / routine
//     readingOutcome == 'recall-for-assessment':
//       not assessed or classification null         → recall-to-assessment-clinic / assessment
//       classification 1–2                          → routine-recall / routine
//       classification 3                            → short-interval-follow-up / assessment
//       classification 4–5                          → urgent-breast-clinic / urgent
//     otherwise                                     → '' / incomplete
//
// Completeness: a routine outcome is withheld while a required answer is missing.
// The record is `complete` when eligibility inputs, consent, the
// views taken, image adequacy, the reading outcome, and — after a recall — the
// imaging classification are all present; otherwise `incomplete`.

/**
 * @typedef {import('./types.js').ScreeningData} ScreeningData
 * @typedef {import('./types.js').GradingResult} GradingResult
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

/** The required answers still missing before a routine result can be final, in words. */
function missingInputs(d) {
  // A symptom alone settles the pathway, so nothing else is needed.
  if (d.eligibility.symptomatic === 'yes') return [];

  const missing = [];
  const need = (label, unanswered) => {
    if (unanswered) missing.push(label);
  };
  const episode = d.context.episodeType;
  need('breast symptom', d.eligibility.symptomatic === '');
  need('episode type', episode === '');
  if (episode !== 'higher-risk-surveillance') {
    need('higher-risk surveillance', d.identification.higherRiskSurveillance === '');
  }
  // The age range applies to routine-recall episodes only.
  if (episode === 'routine-recall' || episode === '') {
    need('age', d.identification.ageYears === null);
  }
  need('consent', d.eligibility.consentGiven === '');
  need('views taken', d.mammogram.viewsTaken === '');
  need('image adequacy', d.mammogram.imageAdequacy === '');
  need('reading outcome', d.reading.readingOutcome === '');
  need(
    'imaging classification',
    d.reading.readingOutcome === 'recall-for-assessment' &&
      d.assessment.assessmentPerformed === 'yes' &&
      d.assessment.imagingClassification === null
  );
  return missing;
}

/** Whether every required input for a final classification is present. */
function isComplete(d) {
  return missingInputs(d).length === 0;
}

/**
 * Compute the full breast-screening classification for the supplied data.
 * @param {ScreeningData} data
 * @returns {{ eligibilityStatus: import('./types.js').EligibilityStatus,
 *             readingOutcome: import('./types.js').ReadingOutcome,
 *             imagingClassification: import('./types.js').ImagingClassification,
 *             screeningOutcome: import('./types.js').ScreeningOutcome,
 *             outcomeBand: import('./types.js').OutcomeBand,
 *             status: ('complete'|'incomplete'),
 *             firedRules: FiredRule[] }}
 */
function calculateGrade(data) {
  const eligibilityStatus = deriveEligibility(data);

  /** @type {FiredRule[]} */
  const firedRules = [];

  let screeningOutcome = '';
  /** @type {import('./types.js').OutcomeBand} */
  let outcomeBand = 'incomplete';

  for (const rule of outcomeRules) {
    let matched = false;
    try {
      matched = rule.evaluate(data);
    } catch (e) {
      console.warn(`Breast-screening rule ${rule.id} evaluation failed:`, e);
    }
    // A routine result is reassuring, so it waits until the record is complete.
    if (matched && rule.outcomeBand === 'routine' && !isComplete(data)) break;
    if (matched) {
      screeningOutcome = rule.screeningOutcome;
      outcomeBand = rule.outcomeBand;
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description
      });
      break; // first-match pathway
    }
  }

  const status = isComplete(data) && screeningOutcome !== ''
    ? 'complete'
    : 'incomplete';

  // Record the derived eligibility decision as an audit row.
  firedRules.unshift({
    id: 'R-ELIGIBILITY-01',
    category: 'eligibility',
    description: eligibilityStatus
      ? `Eligibility status derived as "${eligibilityStatus}"`
      : 'Eligibility status not derived: a required answer is missing'
  });

  return {
    eligibilityStatus,
    readingOutcome: data.reading.readingOutcome,
    imagingClassification: data.assessment.imagingClassification,
    screeningOutcome,
    outcomeBand,
    status,
    firedRules
  };
}

export { missingInputs, isComplete, calculateGrade };

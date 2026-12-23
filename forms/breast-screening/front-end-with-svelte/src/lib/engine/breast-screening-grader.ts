import type { FiredRule, GradingResult, OutcomeBand, ScreeningData } from './types';
import { deriveEligibility, outcomeRules } from './breast-screening-rules';
import { detectFlaggedIssues } from './flagged-issues';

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

/** The required answers still missing before a routine result can be final, in words. */
export function missingInputs(d: ScreeningData): string[] {
  // A symptom alone settles the pathway, so nothing else is needed.
  if (d.eligibility.symptomatic === 'yes') return [];

  const missing: string[] = [];
  const need = (label: string, unanswered: boolean) => {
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
export function isComplete(d: ScreeningData): boolean {
  return missingInputs(d).length === 0;
}

/**
 * Pure function: compute the full breast-screening classification for the
 * supplied data. This is a classification form — there is NO numeric total, no
 * cut-off, and no band table. A screening classification records the outcome and
 * next action; it is not a diagnosis.
 */
export function calculateGrade(data: ScreeningData): GradingResult {
  const eligibilityStatus = deriveEligibility(data);
  const timestamp = new Date().toISOString();

  const firedRules: FiredRule[] = [];

  let screeningOutcome: GradingResult['screeningOutcome'] = '';
  let outcomeBand: OutcomeBand = 'incomplete';

  for (const rule of outcomeRules) {
    let matched = false;
    try {
      matched = rule.evaluate(data);
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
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

  const status = isComplete(data) && screeningOutcome !== '' ? 'complete' : 'incomplete';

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
    firedRules,
    flaggedIssues: detectFlaggedIssues(data),
    timestamp
  };
}

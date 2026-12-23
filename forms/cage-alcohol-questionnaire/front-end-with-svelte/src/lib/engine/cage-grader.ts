import type { AssessmentData, FiredCriterion, GradingResult, ResultBand, YesNo } from './types';
import { cageRules } from './cage-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Evaluate the four CAGE criterion rules and collect the ones that fired.
 */
export function evaluateCriteria(data: AssessmentData): FiredCriterion[] {
  const fired: FiredCriterion[] = [];
  for (const rule of cageRules) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          criterion: rule.criterion,
          points: rule.points,
          category: rule.category,
          description: rule.description
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`CAGE rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Pure function: compute the full CAGE grade for the supplied assessment data.
 *
 * Algorithm (spec §4):
 *   each item point = 1 for "yes", 0 for "no", null when unanswered
 *   minimumScore = number of "yes" answers
 *   cageScore    = minimumScore when every item is answered, else null
 *   resultBand   = minimumScore >= 2 ? 'positive' : minimumScore == 1 ? 'low'
 *                : an item is unanswered ? '' : 'negative'
 *   provisional  = 'low' while an unanswered item could make it 'positive'
 *   thresholdMet = 'yes' at minimumScore >= 2; '' while undecided; else 'no'
 *
 * `flagged-issues.ts` names the unanswered items separately.
 */
export function calculateCageGrade(data: AssessmentData): GradingResult {
  const firedCriteria = evaluateCriteria(data);
  // null marks an unanswered item: it is not a "no".
  const pointFor = (criterion: string, answer: YesNo): 0 | 1 | null =>
    answer === '' ? null : firedCriteria.some((f) => f.criterion === criterion) ? 1 : 0;

  const { cutDown, annoyed, guilty, eyeOpener } = data.criteria;
  const cutDownPoint = pointFor('cut-down', cutDown);
  const annoyedPoint = pointFor('annoyed', annoyed);
  const guiltyPoint = pointFor('guilty', guilty);
  const eyeOpenerPoint = pointFor('eye-opener', eyeOpener);

  const points = [cutDownPoint, annoyedPoint, guiltyPoint, eyeOpenerPoint];
  const unanswered = points.filter((p) => p === null).length;
  // The lowest total still possible, given the unanswered items.
  const minimumScore = points.filter((p) => p === 1).length;
  const cageScore = unanswered === 0 ? minimumScore : null;

  // An incomplete screen never reports "negative", and never hides a raised
  // result: it reports the least severe band still possible.
  const resultBand: ResultBand | '' =
    minimumScore >= 2 ? 'positive' : minimumScore === 1 ? 'low' : unanswered > 0 ? '' : 'negative';
  const provisional = resultBand === 'low' && unanswered > 0;
  const thresholdMet: 'yes' | 'no' | '' = minimumScore >= 2 ? 'yes' : unanswered > 0 ? '' : 'no';

  // Record the derived result-band decision as a `total` audit row, mirroring
  // the grade_rule table's `total` parameter.
  const atLeast = unanswered > 0 ? 'at least ' : '';
  firedCriteria.push({
    id: 'R-TOTAL-BAND-01',
    criterion: 'total',
    points: 0,
    category: 'total-band',
    description:
      minimumScore >= 2
        ? `CAGE ${atLeast}${minimumScore} of 4 (>= 2) — positive screen`
        : unanswered > 0
          ? `CAGE incomplete — ${unanswered} of 4 items unanswered, ${minimumScore} positive so far`
          : minimumScore === 1
            ? 'CAGE 1 of 4 — one positive item; below the standard cut-off'
            : 'CAGE 0 of 4 — no positive items'
  });

  const flaggedIssues = detectFlaggedIssues(data, minimumScore);

  return {
    cutDownPoint,
    annoyedPoint,
    guiltyPoint,
    eyeOpenerPoint,
    cageScore,
    minimumScore,
    resultBand,
    provisional,
    thresholdMet,
    firedCriteria,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}

import type { AssessmentData, FiredCriterion, GradingResult, RiskBand } from './types';
import { centorRules } from './centor-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Compute the McIsaac age modifier for a whole-year age.
 * +1 for ages 3-14, -1 for ages >= 45, 0 for 15-44, and null when the age is
 * missing or under 3, for which McIsaac gives no modifier.
 */
export function ageModifierFor(ageYears: number | null): -1 | 0 | 1 | null {
  if (ageYears === null || ageYears === undefined || ageYears < 3) return null;
  if (ageYears >= 3 && ageYears <= 14) return 1;
  if (ageYears >= 45) return -1;
  return 0;
}

/**
 * Evaluate the four Centor criterion rules and collect the ones that fired.
 */
export function evaluateCriteria(data: AssessmentData): FiredCriterion[] {
  const fired: FiredCriterion[] = [];
  for (const rule of centorRules) {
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
      console.warn(`Centor rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Pure function: compute the full Centor / McIsaac grade for the supplied data.
 *
 * Algorithm (spec §4):
 *   tonsillarExudatePoint = tonsillarExudate == 'yes'            ? 1 : 0
 *   tenderNodesPoint      = tenderAnteriorCervicalNodes == 'yes' ? 1 : 0
 *   feverPoint            = feverOver38 == 'yes'
 *                           || (measuredTemperatureCelsius != null && > 38.0) ? 1 : 0
 *   coughAbsentPoint      = absenceOfCough == 'yes'              ? 1 : 0
 *   centorScore  = sum (0..4)
 *   ageModifier  = 3..14 ? +1 : 15..44 ? 0 : >=45 ? -1 : null (missing, or under 3)
 *   mcIsaacScore = centorScore + ageModifier   (-1..5)
 *   riskBand     = mcIsaacScore <= 1 ? 'low' : mcIsaacScore <= 3 ? 'moderate' : 'high'
 *
 * An unanswered criterion has no point (null). While one, or the age, is missing,
 * "low" is withheld (mcIsaacScore null, riskBand ''); a band that no missing answer
 * can bring down is given as provisional (complete false). Banding uses
 * the McIsaac score so the age-related probability is reflected; the original
 * Centor total is retained alongside.
 */
export function calculateCentorGrade(data: AssessmentData): GradingResult {
  const firedCriteria = evaluateCriteria(data);
  const has = (criterion: string) => firedCriteria.some((f) => f.criterion === criterion);

  // An unanswered criterion has no point (null): it is not a "no". Fever is
  // answered by either the yes/no question or a measured temperature.
  const pointFor = (criterion: string, answered: boolean): 0 | 1 | null =>
    answered ? (has(criterion) ? 1 : 0) : null;
  const tonsillarExudatePoint = pointFor('tonsillar-exudate', data.exudate.tonsillarExudate !== '');
  const tenderNodesPoint = pointFor('tender-nodes', data.nodes.tenderAnteriorCervicalNodes !== '');
  const feverPoint = pointFor(
    'fever',
    data.fever.feverOver38 !== '' || data.fever.measuredTemperatureCelsius !== null
  );
  const coughAbsentPoint = pointFor('cough-absent', data.cough.absenceOfCough !== '');

  const points = [tonsillarExudatePoint, tenderNodesPoint, feverPoint, coughAbsentPoint];
  const pointsSoFar = points.reduce<number>((sum, p) => sum + (p ?? 0), 0);
  const criteriaComplete = points.every((p) => p !== null);
  const centorScore = criteriaComplete ? pointsSoFar : null;

  const ageYears = data.identification.ageYears;
  const ageModifier = ageModifierFor(ageYears);
  const complete = criteriaComplete && ageYears !== null;
  // McIsaac gives no modifier under 3 years, so there is no score to give.
  const underThree = ageYears !== null && ageYears < 3;

  // Lowest score still possible: a missing criterion could add nothing, and a
  // missing age could take 1 away. "Low" is given only for a full assessment; a
  // band that no missing answer can bring down stands, as provisional.
  const lowestScore = pointsSoFar + (ageModifier ?? -1);
  const withheld = underThree || (!complete && lowestScore <= 1);
  const mcIsaacScore = withheld ? null : lowestScore;
  const riskBand: RiskBand = withheld
    ? ''
    : lowestScore <= 1
      ? 'low'
      : lowestScore <= 3
        ? 'moderate'
        : 'high';

  // Record the age modifier as an audit row, mirroring the grade_rule table's
  // `age-modifier` criterion.
  if (ageModifier !== null) {
    firedCriteria.push({
      id: 'R-AGE-MODIFIER-01',
      criterion: 'age-modifier',
      points: ageModifier,
      category: 'mcisaac-modifier',
      description:
        ageModifier > 0
          ? 'Age 3–14 — McIsaac age modifier +1'
          : ageModifier < 0
            ? 'Age 45 or over — McIsaac age modifier −1'
            : 'Age 15–44 — McIsaac age modifier 0'
    });
  }

  // Record the derived risk-band decision as a `band` audit row, mirroring the
  // grade_rule table's `band` criterion.
  if (riskBand !== '') {
    firedCriteria.push({
      id: 'R-BAND-01',
      criterion: 'band',
      points: 0,
      category: 'risk-band',
      description:
        riskBand === 'high'
          ? 'McIsaac 4–5 — high probability of streptococcal pharyngitis'
          : riskBand === 'moderate'
            ? 'McIsaac 2–3 — moderate probability of streptococcal pharyngitis'
            : 'McIsaac ≤ 1 — low probability of streptococcal pharyngitis'
    });
  }

  const flaggedIssues = detectFlaggedIssues(data, mcIsaacScore);

  return {
    tonsillarExudatePoint,
    tenderNodesPoint,
    feverPoint,
    coughAbsentPoint,
    centorScore,
    ageModifier,
    mcIsaacScore,
    riskBand,
    complete,
    firedCriteria,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}

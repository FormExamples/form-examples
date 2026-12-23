import type { AssessmentData, FiredCriterion, GradingResult, RiskBand } from './types';
import { qsofaRules } from './qsofa-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Evaluate the three qSOFA criterion rules and collect the ones that fired.
 */
export function evaluateCriteria(data: AssessmentData): FiredCriterion[] {
  const fired: FiredCriterion[] = [];
  for (const rule of qsofaRules) {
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
      console.warn(`qSOFA rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Pure function: compute the full qSOFA grade for the supplied assessment data.
 *
 * Algorithm (spec §4):
 *   respiratoryRatePoint       = respiratoryRate      != null && >= 22  ? 1 : 0
 *   mentationPoint             = (GCS != null && GCS < 15) || altered=='yes' ? 1 : 0
 *   systolicBloodPressurePoint = systolicBloodPressure != null && <= 100 ? 1 : 0
 *   qsofaScore = sum (0..3); riskBand = qsofaScore >= 2 ? 'higher' : 'lower'
 *
 * A criterion whose observation is missing has no point (null). While one is
 * missing, a score below 2 is withheld (qsofaScore null, riskBand ''): one or
 * more missing criteria could still make the screen positive. A score of 2 or 3
 * already is positive, and is given as provisional (complete false).
 */
export function calculateQsofaGrade(data: AssessmentData): GradingResult {
  const firedCriteria = evaluateCriteria(data);
  const has = (criterion: string) => firedCriteria.some((f) => f.criterion === criterion);

  // A criterion whose observation is missing has no point: it is not negative.
  const point = (criterion: string, recorded: boolean): 0 | 1 | null =>
    has(criterion) ? 1 : recorded ? 0 : null;
  const respiratoryRatePoint = point('respiratory-rate', data.respiratory.respiratoryRate !== null);
  const mentationPoint = point(
    'mentation',
    data.mentation.glasgowComaScale !== null || data.mentation.mentationAltered !== ''
  );
  const systolicBloodPressurePoint = point(
    'systolic-blood-pressure',
    data.circulation.systolicBloodPressure !== null
  );
  const points = [respiratoryRatePoint, mentationPoint, systolicBloodPressurePoint];
  const complete = points.every((p) => p !== null);

  // Positive criteria so far. While one is unrecorded this is the lowest score
  // still possible, so a "lower" band is withheld and a positive screen stands.
  const positives = points.filter((p) => p === 1).length as 0 | 1 | 2 | 3;
  const withheld = !complete && positives < 2;
  const qsofaScore = withheld ? null : positives;
  const riskBand: RiskBand = withheld ? '' : positives >= 2 ? 'higher' : 'lower';
  const thresholdMet: 'yes' | 'no' | '' = withheld ? '' : positives >= 2 ? 'yes' : 'no';

  // Record the derived risk-band decision as a `band` audit row, mirroring the
  // grade_rule table's `band` criterion.
  if (!withheld) {
    firedCriteria.push({
      id: 'R-BAND-01',
      criterion: 'band',
      points: 0,
      category: 'risk-band',
      description:
        positives >= 2
          ? 'qSOFA >= 2 — positive screen; higher risk band'
          : 'qSOFA < 2 — negative screen; lower risk band'
    });
  }

  const flaggedIssues = detectFlaggedIssues(data, qsofaScore);

  return {
    respiratoryRatePoint,
    mentationPoint,
    systolicBloodPressurePoint,
    qsofaScore,
    riskBand,
    thresholdMet,
    complete,
    firedCriteria,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}

import type {
  AnticoagulationRecommendation,
  AssessmentData,
  FiredCriterion,
  GradingResult,
  RiskBand
} from './types';
import { cha2ds2VascRules, missingInputs } from './cha2ds2vasc-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Adjusted annual ischaemic-stroke rate (%) indexed by total score 0-9
 * (Lip et al., Stroke 2010;41:2731-2738).
 */
export const ANNUAL_STROKE_RATE_PERCENT = [0, 1.3, 2.2, 3.2, 4.0, 6.7, 9.8, 9.6, 6.7, 15.2];

/**
 * Evaluate the eight criterion rules and collect the ones that fired.
 */
export function evaluateCriteria(data: AssessmentData): FiredCriterion[] {
  const fired: FiredCriterion[] = [];
  for (const rule of cha2ds2VascRules) {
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
      console.warn(`CHA2DS2-VASc rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/** Compute the age point (mutually-exclusive bands: >= 75 → 2, 65-74 → 1). */
export function calculateAgePoint(ageYears: number | null): 0 | 1 | 2 {
  if (ageYears === null || ageYears === undefined) return 0;
  if (ageYears >= 75) return 2;
  if (ageYears >= 65) return 1;
  return 0;
}

/**
 * Pure function: compute the full CHA2DS2-VASc grade for the supplied
 * assessment data.
 *
 * Algorithm (spec §4). Age is mutually exclusive (never scores both bands):
 *   congestiveHeartFailurePoint = congestiveHeartFailure == 'yes'        ? 1 : 0
 *   hypertensionPoint           = hypertension == 'yes'                  ? 1 : 0
 *   diabetesPoint               = diabetes == 'yes'                      ? 1 : 0
 *   strokePoint                 = priorStrokeTiaThromboembolism == 'yes' ? 2 : 0
 *   vascularDiseasePoint        = vascularDisease == 'yes'               ? 1 : 0
 *   agePoint = ageYears == null ? 0 : >= 75 ? 2 : >= 65 ? 1 : 0
 *   sexPoint                    = sex == 'female'                        ? 1 : 0
 *   cha2ds2VascScore = sum (0..9)
 *   riskBand = (score - sexPoint == 0) low | (score == 1) intermediate
 *            | otherwise high
 *
 * An unanswered criterion scores 0 in `minimumScore`, the least severe result
 * still possible. The total and rate are null, and a low band is withheld (''),
 * until every criterion is answered.
 */
export function calculateCha2ds2VascGrade(data: AssessmentData): GradingResult {
  const firedCriteria = evaluateCriteria(data);

  const congestiveHeartFailurePoint: 0 | 1 = data.cardiac.congestiveHeartFailure === 'yes' ? 1 : 0;
  const hypertensionPoint: 0 | 1 = data.cardiac.hypertension === 'yes' ? 1 : 0;
  const agePoint = calculateAgePoint(data.identification.ageYears);
  const diabetesPoint: 0 | 1 = data.metabolic.diabetes === 'yes' ? 1 : 0;
  const strokePoint: 0 | 2 = data.metabolic.priorStrokeTiaThromboembolism === 'yes' ? 2 : 0;
  const vascularDiseasePoint: 0 | 1 = data.cardiac.vascularDisease === 'yes' ? 1 : 0;
  const sexPoint: 0 | 1 = data.identification.sex === 'female' ? 1 : 0;

  const minimumScore = (congestiveHeartFailurePoint +
    hypertensionPoint +
    agePoint +
    diabetesPoint +
    strokePoint +
    vascularDiseasePoint +
    sexPoint) as GradingResult['minimumScore'];

  const complete = missingInputs(data).length === 0;
  const cha2ds2VascScore = complete ? minimumScore : null;

  let riskBand: RiskBand;
  if (minimumScore - sexPoint === 0) {
    // No risk factor apart from the sex category, which does not count alone.
    riskBand = complete ? 'low' : '';
  } else if (minimumScore === 1) {
    riskBand = 'intermediate';
  } else {
    riskBand = 'high';
  }
  const provisional = !complete && riskBand !== '';

  const anticoagulationRecommendation: AnticoagulationRecommendation =
    riskBand === ''
      ? ''
      : riskBand === 'low'
        ? 'none'
        : riskBand === 'intermediate'
          ? 'consider'
          : 'recommended';

  // A rate belongs to one total, so there is none until the total is final.
  const annualStrokeRatePercent =
    cha2ds2VascScore === null ? null : ANNUAL_STROKE_RATE_PERCENT[cha2ds2VascScore];

  // Record the derived risk-band decision as a `risk-band` audit row, mirroring
  // the grade_rule table's `risk-band` criterion.
  if (riskBand !== '') {
    firedCriteria.push({
      id: 'R-RISK-BAND-01',
      criterion: 'risk-band',
      points: 0,
      category: 'risk-band',
      description: complete
        ? `CHA2DS2-VASc ${cha2ds2VascScore} of 9 — ${riskBand} risk; ` +
          `estimated annual stroke rate ${annualStrokeRatePercent}%`
        : `CHA2DS2-VASc at least ${minimumScore} of 9 — at least ${riskBand} risk`
    });
  }

  const flaggedIssues = detectFlaggedIssues(data, { riskBand, minimumScore, complete });

  return {
    congestiveHeartFailurePoint,
    hypertensionPoint,
    agePoint,
    diabetesPoint,
    strokePoint,
    vascularDiseasePoint,
    sexPoint,
    cha2ds2VascScore,
    minimumScore,
    complete,
    provisional,
    riskBand,
    annualStrokeRatePercent,
    anticoagulationRecommendation,
    firedCriteria,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}

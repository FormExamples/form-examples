import type {
  CardiacStressResult,
  ResultClassification,
  AbnormalitySeverity,
  FiredRule
} from './types';
import {
  hasCriticalResult,
  isPositiveByDukeScoreOnly,
  dukeRiskBand,
  DUKE_LOW_RISK_MIN
} from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis B — abnormality severity & structured-reporting category.
 *
 * Severity ladder (none → minor → moderate → major), grounded in ACC/AHA
 * prognostic stratification and the Duke treadmill score risk bands:
 * - major: a critical result (strongly positive, exertional hypotension,
 *   ischaemia at low workload, or a high-risk Duke score).
 * - moderate: an actionable abnormal finding (induced ischaemia, chest pain,
 *   arrhythmia) without a critical trigger, or a positive test with an
 *   intermediate-risk Duke score.
 * - minor: a positive test with a low-risk Duke score, or an isolated minor finding
 *   (e.g. early termination only).
 * - none: a negative / normal test.
 *
 * The `reportingCategory` carries the structured risk label — the Duke
 * treadmill score risk band where available (low / intermediate / high risk).
 */
export function gradeSeverity(
  r: CardiacStressResult,
  classification: ResultClassification
): {
  abnormalitySeverity: AbnormalitySeverity;
  reportingCategory: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const dukeBand = dukeRiskBand(r.dukeTreadmillScore);

  if (hasCriticalResult(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-01',
      axis: 'severity',
      category: 'critical-result',
      description: 'Critical result present; abnormality severity graded major.'
    });
    return {
      abnormalitySeverity: 'major',
      reportingCategory: dukeBand || 'critical-actionable',
      firedRules
    };
  }

  const actionable = r.ischaemicStChanges || r.chestPainInduced || r.arrhythmiaInduced;

  if (actionable) {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-01',
      axis: 'severity',
      category: 'actionable-finding',
      description:
        'An actionable abnormal finding (induced ischaemia, chest pain, or arrhythmia) is present; severity graded moderate.'
    });
    return {
      abnormalitySeverity: 'moderate',
      reportingCategory: dukeBand || 'actionable-finding',
      firedRules
    };
  }

  // A positive test is never graded "none": the Duke score sets how severe it is.
  if (isPositiveByDukeScoreOnly(r)) {
    const lowRisk = dukeBand === 'duke-low-risk';
    firedRules.push({
      ruleId: lowRisk ? 'R-SEV-MINOR-02' : 'R-SEV-MODERATE-02',
      axis: 'severity',
      category: 'positive-test',
      description: lowRisk
        ? 'Positive test with a low-risk Duke treadmill score and no other finding recorded; severity graded minor.'
        : 'Positive test with an intermediate-risk Duke treadmill score and no other finding recorded; severity graded moderate.'
    });
    return {
      abnormalitySeverity: lowRisk ? 'minor' : 'moderate',
      reportingCategory: dukeBand,
      firedRules
    };
  }

  if (r.terminatedEarly && classification !== 'inconclusive') {
    firedRules.push({
      ruleId: 'R-SEV-MINOR-01',
      axis: 'severity',
      category: 'early-termination',
      description: 'Test terminated early without an actionable finding; severity graded minor.'
    });
    return {
      abnormalitySeverity: 'minor',
      reportingCategory: dukeBand || 'submaximal',
      firedRules
    };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-SEV-NONE-02',
      axis: 'severity',
      category: 'inconclusive',
      description: 'Inconclusive study; abnormality severity not established.'
    });
    return {
      abnormalitySeverity: 'none',
      reportingCategory: dukeBand || 'indeterminate',
      firedRules
    };
  }

  // No finding grades the severity, but the report is incomplete: "none" is not yet known.
  if (missingForConclusion(r).length > 0) {
    firedRules.push({
      ruleId: 'R-SEV-INCOMPLETE-01',
      axis: 'severity',
      category: 'incomplete-report',
      description:
        'No finding that grades severity is recorded, but the report is incomplete; severity withheld.'
    });
    return {
      abnormalitySeverity: '',
      reportingCategory: '',
      firedRules
    };
  }

  firedRules.push({
    ruleId: 'R-SEV-NONE-01',
    axis: 'severity',
    category: 'no-abnormal-finding',
    description: 'No abnormal finding; abnormality severity graded none.'
  });
  // A negative test with a recorded low-risk Duke score is a reassuring band.
  const negativeBand =
    dukeBand ||
    (r.dukeTreadmillScore !== null && r.dukeTreadmillScore >= DUKE_LOW_RISK_MIN
      ? 'duke-low-risk'
      : 'normal');
  return { abnormalitySeverity: 'none', reportingCategory: negativeBand, firedRules };
}

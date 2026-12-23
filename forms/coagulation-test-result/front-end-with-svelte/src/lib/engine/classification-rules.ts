import type { CoagulationResult, ResultClassification, FiredRule } from './types';
import { hasCriticalValue, hasAnyAbnormalValue, hasSpecimenQualityIssue } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis A — result classification.
 *
 * Determines the overall reporting conclusion:
 * - critical: a critical (panic) value is present (INR > 8, fibrinogen < 1.0 g/L,
 *   a DIC picture, or an explicitly flagged critical value / status).
 * - inconclusive: the specimen condition compromises interpretation (clotted,
 *   underfilled, haemolysed, insufficient) and no confident impression exists.
 * - abnormal: the reported status is abnormal, or any result value is outside
 *   its reference range.
 * - normal: a reported normal status with no abnormal value.
 * - '' (shown as Incomplete): nothing abnormal is recorded, but an item a normal
 *   result rests on is missing.
 *
 * Returns the classification plus the audit-trail rules that fired.
 * Rule IDs are stable and identical across every front-end and the back-end.
 */
export function classifyResult(r: CoagulationResult): {
  resultClassification: ResultClassification;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  if (hasCriticalValue(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-01',
      axis: 'classification',
      category: 'critical-value',
      description:
        'A critical value (INR > 8, fibrinogen < 1.0 g/L, a DIC picture, or a flagged critical result) is present; classified as critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  // Before the abnormal rule: a value from an unfit specimen may be an artefact of it.
  if (hasSpecimenQualityIssue(r) && r.impression.trim() === '') {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-01',
      axis: 'classification',
      category: 'specimen-quality',
      description:
        'Specimen condition compromises interpretation and no impression was recorded; classified as inconclusive.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }

  if (r.overallResultStatus === 'abnormal' || hasAnyAbnormalValue(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-01',
      axis: 'classification',
      category: 'abnormal-value',
      description:
        'The reported status is abnormal or one or more result values are outside the reference range; classified as abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  // Nothing abnormal is recorded, but the evidence for a normal result is not all there.
  if (missingForConclusion(r).length > 0) {
    firedRules.push({
      ruleId: 'R-CLASS-INCOMPLETE-01',
      axis: 'classification',
      category: 'incomplete-report',
      description:
        'No abnormality is recorded, but the report is incomplete; result classification withheld.'
    });
    return { resultClassification: '', firedRules };
  }

  firedRules.push({
    ruleId: 'R-CLASS-NORMAL-01',
    axis: 'classification',
    category: 'no-abnormal-value',
    description:
      'No abnormal or critical result values on a satisfactory specimen; classified as normal.'
  });
  return { resultClassification: 'normal', firedRules };
}

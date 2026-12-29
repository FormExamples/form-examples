import { hasSpecimenWarning } from './interpretation';
import type { BloodTestResult, ResultClassification, FiredRule } from './types';
import { hasCriticalValue, hasAnyClassifiableAbnormality } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis A — result classification.
 *
 * Determines the overall reporting conclusion against reference ranges and
 * critical (panic) values:
 * - critical: a critical (panic) value is present.
 * - inconclusive: a specimen quality concern prevents a normal conclusion.
 * - abnormal: one or more abnormal results are present.
 * - normal: no abnormal result on an adequate specimen.
 * - '' (shown as Incomplete): nothing abnormal is recorded, but an item a normal
 *   result rests on is missing.
 *
 * Returns the classification plus the audit-trail rules that fired.
 * Rule IDs are stable and identical across every front-end and the back-end.
 */
export function classifyResult(r: BloodTestResult): {
  resultClassification: ResultClassification;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  if (hasCriticalValue(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-01',
      axis: 'classification',
      category: 'critical-value',
      description: 'A critical (panic) value is present; classified as critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  // Before the abnormal rule: a value from an unfit specimen may be an artefact of it.
  if (r.specimenCondition === 'insufficient' && !r.impression?.trim()) {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-02',
      axis: 'classification',
      category: 'inadequate-specimen',
      description:
        'Specimen was insufficient and no impression was recorded; classified as inconclusive.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }

  if (hasAnyClassifiableAbnormality(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-01',
      axis: 'classification',
      category: 'abnormal-result',
      description:
        'One or more abnormal results are present, or a structured band (eGFR CKD stage or HbA1c band) deviates from normal; classified as abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  // Nothing abnormal is recorded, but the evidence for a normal result is not all there.
  if (hasSpecimenWarning(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-03',
      axis: 'classification',
      category: 'specimen-quality',
      description: 'Specimen quality needs review before a normal result can be confirmed.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }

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
    category: 'no-abnormal-result',
    description: 'No abnormal results on an adequate specimen; classified as normal.'
  });
  return { resultClassification: 'normal', firedRules };
}

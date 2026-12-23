import type { TumorMarkerResult, ResultClassification, FiredRule } from './types';
import { isCriticalResult, hasGermCellCriticalMarker, hasActionSignal } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis A — result classification.
 *
 * Determines the overall reporting conclusion in clinical context:
 * - critical: a very high AFP / beta-hCG (germ-cell pattern), or the reporting
 *   clinician recorded the overall status as critical.
 * - inconclusive: the specimen was insufficient.
 * - abnormal: a markedly elevated value, a rising trend on treatment, or the
 *   reporting clinician recorded the overall status as abnormal.
 * - normal: no action signal and an interpretable result.
 * - '' (shown as Incomplete): nothing abnormal is recorded, but an item a normal
 *   result rests on is missing.
 *
 * Returns the classification plus the audit-trail rules that fired.
 * Rule IDs are stable and identical across every front-end and the back-end.
 */
export function classifyResult(r: TumorMarkerResult): {
  resultClassification: ResultClassification;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  if (isCriticalResult(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-01',
      axis: 'classification',
      category: 'critical-result',
      description: hasGermCellCriticalMarker(r)
        ? 'A very high AFP / beta-hCG (suggesting a germ-cell tumour) is present; classified as critical.'
        : 'Overall result status recorded as critical; classified as critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  if (r.specimenCondition === 'insufficient') {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-01',
      axis: 'classification',
      category: 'no-interpretable-result',
      description:
        'No interpretable marker result (specimen insufficient); classified as inconclusive.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }

  if (hasActionSignal(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-01',
      axis: 'classification',
      category: 'action-signal',
      description:
        'A markedly elevated value or a rising trend on treatment is present; classified as abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  if (r.overallResultStatus === 'abnormal') {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-02',
      axis: 'classification',
      category: 'reported-abnormal',
      description: 'Overall result status recorded as abnormal; classified as abnormal.'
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
    category: 'no-action-signal',
    description:
      'No markedly elevated value, no rising trend, and an interpretable result; classified as normal.'
  });
  return { resultClassification: 'normal', firedRules };
}

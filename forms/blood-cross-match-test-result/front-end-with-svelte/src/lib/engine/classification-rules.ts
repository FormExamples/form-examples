import type { BloodCrossMatchResult, ResultClassification, FiredRule } from './types';
import { hasAnyAbnormalFinding, isAboDiscrepancy, isTwoSampleRuleUnmet } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis A — result classification.
 *
 * Determines the overall compatibility conclusion:
 * - critical: an identity check failed or the reporter marked the result critical.
 * - abnormal: a positive screen, incompatible crossmatch, other abnormal
 *   finding or reported abnormal status.
 * - inconclusive: crossmatch not performed and grouping incomplete, with no
 *   confident impression recorded.
 * - normal: a complete, concordant work-up for the recorded test.
 * - '' (shown as Incomplete): nothing abnormal is recorded, but an item a normal
 *   result rests on is missing.
 *
 * Returns the classification plus the audit-trail rules that fired.
 * Rule IDs are stable and identical across every front-end and the back-end.
 */
export function classifyResult(r: BloodCrossMatchResult): {
  resultClassification: ResultClassification;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  if (isAboDiscrepancy(r) || isTwoSampleRuleUnmet(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-01',
      axis: 'classification',
      category: 'identity-safety',
      description:
        'An ABO discrepancy (historical-group non-concordance) or an unmet two-sample group-check rule is present; classified as critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  if (r.overallResultStatus === 'critical') {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-02',
      axis: 'classification',
      category: 'critical-result',
      description: 'The reporter marked the result critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  if (r.crossmatchResult === 'incompatible' || r.antibodyScreenResult === 'positive') {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-01',
      axis: 'classification',
      category: 'incompatible-or-antibodies',
      description:
        'An incompatible crossmatch or a positive antibody screen is present. The result is abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  if (hasAnyAbnormalFinding(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-02',
      axis: 'classification',
      category: 'abnormal-finding',
      description:
        'An abnormal structured finding (e.g. insufficient compatible units) is present; classified as abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  if (r.crossmatchResult === 'not-performed' && !r.aboGroup?.trim() && !r.impression?.trim()) {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-01',
      axis: 'classification',
      category: 'incomplete-workup',
      description:
        'Crossmatch not performed and grouping incomplete with no impression recorded; classified as inconclusive.'
    });
    return { resultClassification: 'inconclusive', firedRules };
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
    category: r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible',
    description:
      r.crossmatchResult === 'not-performed'
        ? 'Group and screen complete. Unit compatibility was not tested.'
        : 'Compatible result on a complete, concordant work-up with no critical result; classified as normal.'
  });
  return { resultClassification: 'normal', firedRules };
}

import type {
  BloodCrossMatchResult,
  ResultClassification,
  AbnormalitySeverity,
  FollowUpUrgency,
  FiredRule
} from './types';
import { hasCriticalResult, insufficientUnits } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis D — follow-up urgency, plus the target timeframe and recommended action.
 *
 * Escalation ladder (routine → recommended → urgent → critical-alert). A
 * critical finding or reported critical status auto-escalates to critical-alert
 * regardless of the other axes (the safety invariant). The least-urgent band is
 * chosen only when no rule fires.
 */
export function gradeFollowUp(
  r: BloodCrossMatchResult,
  classification: ResultClassification,
  severity: AbnormalitySeverity
): {
  followUpUrgency: FollowUpUrgency;
  targetTimeframe: string;
  recommendedAction: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  // ─── critical-alert: auto-escalation invariant ───
  if (hasCriticalResult(r) || classification === 'critical') {
    firedRules.push({
      ruleId: 'R-FU-CRITICAL-01',
      axis: 'follow-up',
      category: 'critical-result',
      description:
        'A critical finding or a reported critical status escalates follow-up to critical-alert.'
    });
    return {
      followUpUrgency: 'critical-alert',
      targetTimeframe: 'immediate',
      recommendedAction:
        'Communicate the critical result directly to the requester now, withhold issue until resolved, and document the conversation.',
      firedRules
    };
  }

  // ─── urgent ───
  if (severity === 'major') {
    firedRules.push({
      ruleId: 'R-FU-URGENT-01',
      axis: 'follow-up',
      category: 'major-abnormality',
      description: 'Major abnormality present; follow-up urgency graded urgent.'
    });
    return {
      followUpUrgency: 'urgent',
      targetTimeframe: 'within 1 hour',
      recommendedAction:
        'Escalate to the consultant haematologist and expedite resolution before issue.',
      firedRules
    };
  }

  // ─── recommended ───
  if (severity === 'moderate' || insufficientUnits(r)) {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-01',
      axis: 'follow-up',
      category: 'moderate-abnormality',
      description: 'Moderate abnormality present; follow-up recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'before issue',
      recommendedAction: 'Review the shortfall with the transfusion laboratory before issue.',
      firedRules
    };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-02',
      axis: 'follow-up',
      category: 'inconclusive',
      description: 'Inconclusive work-up; repeat or complete testing recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'before issue',
      recommendedAction:
        'Recommend a repeat sample or completion of testing to resolve the inconclusive work-up.',
      firedRules
    };
  }

  // A request for units is still outstanding after grouping and screening alone.
  const untested = r.crossmatchResult === 'not-performed';
  if (
    classification === 'abnormal' ||
    (untested && (r.requestType === 'crossmatch' || r.requestType === 'emergency-issue'))
  ) {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-03',
      axis: 'follow-up',
      category: 'review',
      description: 'Review the findings and confirm compatibility before issue.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'before issue',
      recommendedAction: untested
        ? 'Group and screen only: no unit has been shown to be compatible. Review the request and complete the required checks before issue.'
        : 'Review the abnormal result and any special requirements before issue.',
      firedRules
    };
  }

  if (missingForConclusion(r).length > 0) {
    firedRules.push({
      ruleId: 'R-FU-INCOMPLETE-01',
      axis: 'follow-up',
      category: 'incomplete-report',
      description:
        'No escalation rule fired, but the report is incomplete; follow-up advice withheld.'
    });
    return { followUpUrgency: '', targetTimeframe: '', recommendedAction: '', firedRules };
  }

  // ─── routine: least-urgent band, no rule fired ───
  firedRules.push({
    ruleId: 'R-FU-ROUTINE-01',
    axis: 'follow-up',
    category: r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible',
    description: 'No escalation rule fired; routine follow-up only.'
  });
  return {
    followUpUrgency: 'routine',
    targetTimeframe: 'no specific follow-up',
    recommendedAction:
      r.crossmatchResult === 'not-performed'
        ? 'Group and screen only: no unit has been shown to be compatible. Crossmatch before issue, or use electronic issue where local criteria are met.'
        : 'Issue compatible units per the standard transfusion pathway; manage per usual care.',
    firedRules
  };
}

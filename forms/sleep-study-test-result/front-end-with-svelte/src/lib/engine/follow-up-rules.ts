import type {
  SleepStudyResult,
  ResultClassification,
  AbnormalitySeverity,
  FollowUpUrgency,
  FiredRule
} from './types';
import { hasCriticalFinding, hasOnlyPeriodicLimbMovements } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis D — follow-up urgency, plus the target timeframe and recommended action.
 *
 * Escalation ladder (routine → recommended → urgent → critical-alert). A
 * critical finding — severe OSA with significant desaturation, or nocturnal
 * hypoventilation — auto-escalates to critical-alert regardless of the other
 * axes (the safety invariant), triggering an urgent CPAP / ventilation review
 * and noting occupational-driver (DVLA) implications. The least-urgent band is
 * chosen only when no rule fires.
 */
export function gradeFollowUp(
  r: SleepStudyResult,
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
  if (hasCriticalFinding(r) || classification === 'critical') {
    firedRules.push({
      ruleId: 'R-FU-CRITICAL-01',
      axis: 'follow-up',
      category: 'critical-result',
      description:
        'Critical finding auto-escalates follow-up urgency to critical-alert regardless of the other axes.'
    });
    return {
      followUpUrgency: 'critical-alert',
      targetTimeframe: 'immediate',
      recommendedAction:
        'Arrange an urgent CPAP / ventilation review, communicate the critical result directly to the referrer now and document the conversation, and advise on occupational-driver (DVLA) implications.',
      firedRules
    };
  }

  // ─── urgent ───
  if (severity === 'major') {
    firedRules.push({
      ruleId: 'R-FU-URGENT-01',
      axis: 'follow-up',
      category: 'major-abnormality',
      description: 'Major abnormality (severe OSA) present; follow-up urgency graded urgent.'
    });
    return {
      followUpUrgency: 'urgent',
      targetTimeframe: 'within 2 weeks',
      recommendedAction:
        'Arrange urgent sleep-clinic review for CPAP titration and advise on DVLA driving implications.',
      firedRules
    };
  }

  // ─── recommended ───
  if (severity === 'moderate') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-01',
      axis: 'follow-up',
      category: 'moderate-abnormality',
      description: 'Moderate abnormality present; follow-up recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'within 6 weeks',
      recommendedAction:
        'Recommend sleep-clinic review and consider CPAP if symptomatic, as clinically indicated.',
      firedRules
    };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-02',
      axis: 'follow-up',
      category: 'inconclusive',
      description: 'Inconclusive study; repeat or alternative study recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'within 6 weeks',
      recommendedAction:
        'Recommend a repeat or alternative sleep study to resolve the inconclusive result.',
      firedRules
    };
  }

  if (severity === 'minor') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-03',
      axis: 'follow-up',
      category: 'minor-abnormality',
      description: 'Mild OSA or periodic limb movements; conservative follow-up recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'within 3 months',
      recommendedAction: hasOnlyPeriodicLimbMovements(r)
        ? 'Manage periodic limb movements per the relevant sleep-medicine pathway.'
        : 'Recommend conservative measures and review symptoms; escalate to CPAP if symptomatic.',
      firedRules
    };
  }

  // Nothing abnormal is recorded, but the evidence for a normal result is not all there.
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
    category: 'normal',
    description: 'No escalation rule fired; routine follow-up only.'
  });
  return {
    followUpUrgency: 'routine',
    targetTimeframe: 'no specific follow-up',
    recommendedAction: 'No specific sleep-study follow-up required; manage per usual care.',
    firedRules
  };
}

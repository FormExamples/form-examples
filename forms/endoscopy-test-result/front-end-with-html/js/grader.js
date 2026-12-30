import { detectFlags } from './flags.js';
import { classifyResult, gradeCompleteness, gradeFollowUp, gradeSeverity } from './rules.js';

export function deriveRecommendation(classification, severity, urgency) {
  if (!urgency) return '';
  if (urgency === 'critical-alert') return 'urgent-review';
  if (severity === 'major') return 'specialist-referral';
  if (classification === 'inconclusive' || severity === 'moderate') return 'further-imaging';
  if (severity === 'minor') return 'routine-follow-up';
  return 'no-action';
}

export function calculateGrade(result) {
  const r = result || {};
  const firedRules = [];
  const a = classifyResult(r);
  firedRules.push(...a.firedRules);
  const b = gradeSeverity(r, a.resultClassification);
  firedRules.push(...b.firedRules);
  const c = gradeCompleteness(r);
  firedRules.push(...c.firedRules);
  const d = gradeFollowUp(r, a.resultClassification, b.abnormalitySeverity);
  firedRules.push(...d.firedRules);
  const recommendation = deriveRecommendation(
    a.resultClassification,
    b.abnormalitySeverity,
    d.followUpUrgency
  );
  const flags = detectFlags(r);
  const complete = c.missingItems.length === 0;
  return {
    resultClassification: a.resultClassification,
    abnormalitySeverity: b.abnormalitySeverity,
    reportingCategory: b.reportingCategory,
    reportCompletenessPercent: c.reportCompletenessPercent,
    followUpUrgency: d.followUpUrgency,
    targetTimeframe: d.targetTimeframe,
    recommendedAction: d.recommendedAction,
    recommendation,
    complete,
    provisional: !complete,
    missingItems: c.missingItems,
    firedRules,
    flags
  };
}

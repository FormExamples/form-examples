import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 12) {
    riskBand = 'impending-respiratory-failure';
    recommendedAction =
      'Impending respiratory failure (Westley >= 12) \u2014 EMERGENCY paediatric airway call (anaesthetics/ENT/PICU), immediate nebulized adrenaline, oxygen, and IV/IM dexamethasone.';
  } else if (ev.dangerSign) {
    riskBand = 'impending-respiratory-failure';
    recommendedAction =
      'Impending respiratory failure (altered consciousness or cyanosis, whatever the total score) — EMERGENCY paediatric airway call (anaesthetics/ENT/PICU), immediate nebulized adrenaline, oxygen, and IV/IM dexamethasone.';
  } else if (ev.totalScore >= 6) {
    riskBand = 'severe-croup';
    recommendedAction =
      'Severe croup (Westley 6\u201311) \u2014 administer nebulized adrenaline (epinephrine) + oral/IM dexamethasone 0.15\u20130.6 mg/kg, supplemental O2 if hypoxic, and admit/observe closely.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'moderate-croup';
    recommendedAction =
      'Moderate croup (Westley 3\u20135) \u2014 give single-dose oral dexamethasone, keep child calm, and observe in ED for 2\u20134 hours to confirm resolution of stridor at rest.';
  } else if (complete) {
    riskBand = 'mild-croup';
    recommendedAction =
      'Mild croup (Westley 0\u20132) \u2014 single-dose oral dexamethasone (0.15 mg/kg), parental safety-netting, and home care if tolerating fluids.';
  }
  const score = !complete && riskBand === '' ? null : ev.totalScore;
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

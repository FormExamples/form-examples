import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // Obstruction is an airway emergency, and severe obesity is never "low risk",
  // although the original LEMON score (Reed 2005) gives them 1 and 0 points.
  const obstruction = data?.airway?.obstructionObesity === 'airway-obstruction';
  const obesity = data?.airway?.obstructionObesity === 'obesity-only';
  if (ev.totalScore >= 5 || obstruction) {
    riskBand = 'high-difficult-airway-risk';
    recommendedAction =
      'High predicted difficult airway (LEMON 5 or more, or airway obstruction) \u2014 summon senior anaesthetist, prepare video laryngoscopy, supraglottic rescue, and front-of-neck airway (FONA) kit before induction.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'moderate-difficult-airway-risk';
    recommendedAction =
      'Moderate difficult-airway risk (LEMON 2\u20134) \u2014 optimize ramping/pre-oxygenation, have video laryngoscope and bougie immediately available.';
  } else if (complete && !obesity) {
    riskBand = 'low-difficult-airway-risk';
    recommendedAction =
      'Low predicted difficult airway (LEMON 0\u20131) \u2014 proceed with standard airway plan and routine Plan B/C/D backup.';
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

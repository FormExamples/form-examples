import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'high-risk-uncontrolled';
    recommendedAction =
      'Urgent GP/respiratory review, step up anti-inflammatory reliever (AIR/MART) therapy, check adherence/triggers, and consider specialist severe-asthma referral.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'partially-controlled';
    recommendedAction =
      'Optimize ICS-containing therapy, address inhaler technique and triggers, issue updated PAAP, and review in 4\u20138 weeks.';
  } else if (complete) {
    riskBand = 'well-controlled';
    recommendedAction =
      'Asthma well controlled; reinforce PAAP, inhaler technique, and routine annual review in 12 months.';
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

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 11) {
    riskBand = 'severe-complex-wound';
    recommendedAction =
      'Severe / complex pressure ulcer (PUSH 11\u201317) \u2014 urgent Tissue Viability referral, pressure-relieving mattress, nutritional optimization, debridement review, and Category 3/4 incident/safeguarding review.';
  } else if (ev.totalScore >= 5) {
    riskBand = 'moderate-wound-active-care';
    recommendedAction =
      'Moderate pressure injury (PUSH 5\u201310) \u2014 structured moisture-balance dressing plan, 2-hourly offloading/repositioning, and weekly PUSH trend re-scoring.';
  } else if (complete) {
    riskBand = 'mild-or-healing-wound';
    recommendedAction =
      'Mild or healing pressure injury (PUSH 0\u20134) \u2014 maintain offloading, skin protection, and document wound closure.';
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

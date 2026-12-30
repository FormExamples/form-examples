import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 91) {
    riskBand = 'slight-or-independent';
    recommendedAction =
      'Independent or slight dependency (91\u2013100) \u2014 safe for standard home discharge with routine community support if needed.';
  } else if (complete && ev.totalScore >= 61) {
    riskBand = 'moderate-dependency';
    recommendedAction =
      'Moderate dependency (61\u201390) \u2014 arrange OT/PT rehabilitation, adaptive equipment, and targeted home-care package.';
  } else if (complete && ev.totalScore >= 21) {
    riskBand = 'severe-dependency';
    recommendedAction =
      'Severe dependency (21\u201360) \u2014 multidisciplinary discharge planning, intensive rehabilitation or multi-visit daily care package.';
  } else if (complete) {
    riskBand = 'total-dependency';
    recommendedAction =
      'Total functional dependency (0\u201320) \u2014 requires 24-hour nursing/personal care support, pressure-area prevention, and carer/continuing-healthcare assessment.';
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

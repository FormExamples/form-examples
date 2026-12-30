import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 7) {
    riskBand = 'high-function-independent';
    recommendedAction =
      'High instrumental ADL function (7\u20138/8) \u2014 able to live independently in the community with minimal or no formal support.';
  } else if (complete && ev.totalScore >= 4) {
    riskBand = 'moderate-impairment';
    recommendedAction =
      'Moderate IADL impairment (4\u20136/8) \u2014 arrange targeted home support (e.g. medication blister pack, meal/transport aid, cognitive screening if declining).';
  } else if (complete) {
    riskBand = 'low-function-dependent';
    recommendedAction =
      'Low IADL function / dependent (0\u20133/8) \u2014 evaluate for cognitive decline/frailty, review medication & financial safeguarding, and establish daily community or supported-living care.';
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

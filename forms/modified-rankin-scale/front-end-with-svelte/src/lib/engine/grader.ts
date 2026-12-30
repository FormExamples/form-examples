import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 6) {
    riskBand = 'deceased';
    recommendedAction =
      'mRS 6 (Deceased) \u2014 complete stroke registry mortality audit and bereavement documentation.';
  } else if (ev.totalScore >= 4) {
    riskBand = 'severe-dependency';
    recommendedAction =
      'mRS 4\u20135 (Moderately severe to severe disability) \u2014 multidisciplinary neuro-rehabilitation, complex discharge / 24-hour care planning, and carer support.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'moderate-disability';
    recommendedAction =
      'mRS 3 (Moderate disability) \u2014 arrange early supported discharge (ESD) or community stroke rehabilitation and home adaptations.';
  } else if (complete) {
    riskBand = 'functional-independence';
    recommendedAction =
      'mRS 0\u20132 (Functional independence) \u2014 secondary stroke prevention, fatigue/mood follow-up, and driving/return-to-work advice.';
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

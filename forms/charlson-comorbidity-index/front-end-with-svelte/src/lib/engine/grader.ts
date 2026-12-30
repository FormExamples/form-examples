import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'very-high-comorbidity';
    recommendedAction =
      'Age-adjusted CCI >= 5 (estimated 10-year survival <= 21%) \u2014 prioritize goals-of-care discussion, multidisciplinary optimization, and conservative perioperative risk counselling.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'moderate-high-comorbidity';
    recommendedAction =
      'Age-adjusted CCI 3\u20134 (estimated 10-year survival 53\u201377%) \u2014 heightened morbidity burden; review polypharmacy and perioperative/oncology fitness.';
  } else if (ev.totalScore >= 1) {
    riskBand = 'mild-comorbidity';
    recommendedAction =
      'Age-adjusted CCI 1\u20132 (estimated 10-year survival 90\u201396%) \u2014 mild comorbidity burden; routine chronic disease management.';
  } else if (complete) {
    riskBand = 'no-comorbidity';
    recommendedAction =
      'Age-adjusted CCI 0 (estimated 10-year survival 98%) \u2014 minimal chronic comorbidity burden.';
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

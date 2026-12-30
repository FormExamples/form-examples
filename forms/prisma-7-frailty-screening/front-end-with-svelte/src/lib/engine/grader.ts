import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'high-frailty-cga-urgent';
    recommendedAction =
      'High frailty screen (PRISMA-7 5\u20137) \u2014 arrange prompt Comprehensive Geriatric Assessment (CGA), structured medication review, falls prevention, and advance care planning.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'positive-frailty-screen';
    recommendedAction =
      'Positive frailty screen (PRISMA-7 3\u20134; NICE NG56 threshold >= 3) \u2014 offer Comprehensive Geriatric Assessment, Barthel/Lawton ADL review, and polypharmacy optimization.';
  } else if (complete) {
    riskBand = 'negative-frailty-screen';
    recommendedAction =
      'Negative frailty screen (PRISMA-7 0\u20132) \u2014 routine preventive older-adult care.';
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

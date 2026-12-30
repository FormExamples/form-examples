import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 20) {
    riskBand = 'severe-luts';
    recommendedAction =
      'Severe LUTS (IPSS 20\u201335) \u2014 assess post-void residual, renal function, DRE/PSA counselling, optimize alpha-blocker/5-ARI therapy, and refer to urology.';
  } else if (ev.totalScore >= 8) {
    riskBand = 'moderate-luts';
    recommendedAction =
      'Moderate LUTS (IPSS 8\u201319) \u2014 lifestyle/bladder-training measures, urinalysis, and discuss first-line pharmacotherapy (e.g. alpha-blocker per NICE CG97).';
  } else if (complete) {
    riskBand = 'mild-luts';
    recommendedAction =
      'Mild LUTS (IPSS 0\u20137) \u2014 reassurance, conservative fluid/caffeine advice, and watchful waiting.';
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

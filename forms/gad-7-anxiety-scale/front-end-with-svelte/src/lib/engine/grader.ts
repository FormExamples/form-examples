import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 15) {
    riskBand = 'severe-anxiety';
    recommendedAction =
      'Severe anxiety (GAD-7 15\u201321) \u2014 active treatment with high-intensity CBT and/or SSRI/SNRI pharmacotherapy and screen for comorbid depression.';
  } else if (ev.totalScore >= 10) {
    riskBand = 'moderate-anxiety';
    recommendedAction =
      'Moderate anxiety (GAD-7 10\u201314; clinical cut-point >= 10) \u2014 further diagnostic evaluation for GAD/panic/PTSD and offer evidence-based psychological therapy.';
  } else if (ev.totalScore >= 5) {
    riskBand = 'mild-anxiety';
    recommendedAction =
      'Mild anxiety (GAD-7 5\u20139) \u2014 active monitoring, psychoeducation, and guided self-help.';
  } else if (complete) {
    riskBand = 'minimal-anxiety';
    recommendedAction = 'Minimal anxiety symptoms (GAD-7 0\u20134) \u2014 routine care.';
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

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 4) {
    riskBand = 'highly-consistent-with-adhd';
    recommendedAction =
      'Positive WHO ASRS v1.1 Part A screen (>= 4 of 6 shaded items) \u2014 symptoms are highly consistent with adult ADHD; refer for comprehensive diagnostic interview (DIVA-5 / specialist assessment).';
  } else if (ev.totalScore >= 2) {
    riskBand = 'borderline-adhd-screen';
    recommendedAction =
      'Borderline Part A screen (2\u20133 shaded items) \u2014 review Part B symptom burden, childhood onset (<12 years), and functional impairment across settings.';
  } else if (complete) {
    riskBand = 'unlikely-adult-adhd';
    recommendedAction =
      'Negative WHO ASRS v1.1 Part A screen (0\u20131 shaded items) \u2014 adult ADHD less likely; consider differential causes of inattention (sleep, anxiety, depression).';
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

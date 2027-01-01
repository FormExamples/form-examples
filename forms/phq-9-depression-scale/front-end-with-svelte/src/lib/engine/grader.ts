import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // Minimal and mild are reassuring bands: never give one beside a positive item 9,
  // nor from a partial sum, which can only rise as the other items are answered.
  const item9Positive = ['1', '2', '3'].includes(data?.phq?.q9SelfHarm ?? '');
  if (ev.totalScore >= 20) {
    riskBand = 'severe-depression';
    recommendedAction =
      'Severe depression (PHQ-9 20\u201327) \u2014 urgent clinical review, active suicide risk assessment, combined pharmacotherapy and specialist psychological care.';
  } else if (ev.totalScore >= 15) {
    riskBand = 'moderately-severe-depression';
    recommendedAction =
      'Moderately severe depression (PHQ-9 15\u201319) \u2014 active treatment with antidepressant and/or evidence-based psychotherapy plus close follow-up.';
  } else if (ev.totalScore >= 10) {
    riskBand = 'moderate-depression';
    recommendedAction =
      'Moderate depression (PHQ-9 10\u201314) \u2014 discuss treatment plan (CBT/psychotherapy and/or pharmacotherapy) and repeat PHQ-9 in 2\u20134 weeks.';
  } else if (item9Positive) {
    recommendedAction =
      'PHQ-9 item 9 is positive (thoughts of death or self-harm), so no low severity band is given for this score — assess suicide risk now, before making a routine plan.';
  } else if (complete && ev.totalScore >= 5) {
    riskBand = 'mild-depression';
    recommendedAction =
      'Mild depression (PHQ-9 5–9) — watchful waiting, guided self-help/lifestyle support, and repeat PHQ-9 at follow-up.';
  } else if (complete) {
    riskBand = 'minimal-depression';
    recommendedAction = 'Minimal or no depressive symptoms (PHQ-9 0–4) — routine care.';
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

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 12) {
    riskBand = 'severe-depression-likely';
    recommendedAction =
      'Severe depression indicated (GDS-15 12\u201315) \u2014 urgent older-adult psychiatry / GP evaluation, suicide risk assessment, and social/medical workup.';
  } else if (ev.totalScore >= 9) {
    riskBand = 'moderate-depression-likely';
    recommendedAction =
      'Moderate depression indicated (GDS-15 9\u201311) \u2014 structured clinical depression assessment, review physical contributors (B12/TSH/medications), and initiate treatment.';
  } else if (ev.totalScore >= 5) {
    riskBand = 'mild-depression-likely';
    recommendedAction =
      'Mild depression suggested (GDS-15 5\u20138) \u2014 follow-up clinical interview, social prescribing, and screen for cognitive/physical comorbidity.';
  } else if (complete) {
    riskBand = 'normal-mood';
    recommendedAction = 'Normal older-adult mood screen (GDS-15 0\u20134) \u2014 routine care.';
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

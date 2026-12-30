import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 7) {
    riskBand = 'high-probability';
    recommendedAction =
      'High probability of acute appendicitis (score 7\u201310) \u2014 urgent general surgery review for appendicectomy / preoperative imaging per local policy.';
  } else if (ev.totalScore >= 5) {
    riskBand = 'equivocal';
    recommendedAction =
      'Equivocal / compatible with appendicitis (score 5\u20136) \u2014 surgical observation and targeted ultrasound or CT abdomen/pelvis.';
  } else if (complete) {
    riskBand = 'low-probability';
    recommendedAction =
      'Low probability of acute appendicitis (score 0\u20134) \u2014 consider alternative diagnoses and give clear safety-netting return advice.';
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

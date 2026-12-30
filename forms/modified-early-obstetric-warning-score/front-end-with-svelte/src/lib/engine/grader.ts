import type { AssessmentData, GradingResult } from './types.js';
import { evaluateMeows } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateMeows(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.redCount >= 2) {
    riskBand = 'emergency';
    recommendedAction =
      'Immediate emergency obstetric and anaesthetic team activation (2222) with continuous monitoring.';
  } else if (ev.redCount === 1 || ev.yellowCount >= 2) {
    riskBand = 'urgent-review';
    recommendedAction =
      'Urgent medical/obstetric review within 30 minutes and 15-30 minute repeat observations.';
  } else if (ev.yellowCount === 1) {
    riskBand = 'repeat-observations';
    recommendedAction =
      'Inform midwife-in-charge and repeat full MEOWS observations within 30 minutes.';
  } else if (complete) {
    riskBand = 'routine';
    recommendedAction =
      'All MEOWS parameters in normal green zone; continue routine maternal observations.';
  }
  const score = !complete && riskBand === '' ? null : ev.score;
  const flaggedIssues = detectFlaggedIssues(data, ev);
  return {
    score,
    redTriggers: ev.redCount,
    yellowTriggers: ev.yellowCount,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

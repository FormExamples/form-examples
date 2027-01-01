import type { AssessmentData, GradingResult } from './types.js';
import { evaluateSbar } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateSbar(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.urgencyLevel === 'immediate-emergency') {
    riskBand = 'immediate-escalation';
    score = ev.filledSections;
    recommendedAction =
      'Immediate bedside senior escalation required — confirm physical attendance and closed-loop responsibility now.';
  } else if (ev.urgencyLevel === 'urgent-within-30m') {
    riskBand = 'urgent-handover';
    score = ev.filledSections;
    recommendedAction =
      'Urgent clinical review within 30 minutes — verify closed-loop read-back and safety-netting plan.';
  } else if (complete && ev.readBackConfirmed !== 'yes') {
    score = ev.filledSections;
    recommendedAction =
      'SBAR sections are complete but the read-back was not confirmed: the handover is not closed. Ask the receiver to repeat the actions, timeframe and responsibility.';
  } else if (complete) {
    riskBand = 'routine-complete';
    score = ev.filledSections;
    recommendedAction = 'Structured SBAR handover complete with closed-loop ownership confirmed.';
  }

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

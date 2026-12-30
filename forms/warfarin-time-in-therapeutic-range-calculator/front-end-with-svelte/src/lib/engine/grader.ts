import type { AssessmentData, GradingResult } from './types.js';

import { evaluateTtr } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateTtr(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.latestInr !== null && ev.latestInr >= 5.0) {
    riskBand = 'critical-supratherapeutic-inr';
    recommendedAction = `URGENT: Latest INR ${ev.latestInr} (>= 5.0) — withhold warfarin, screen for bleeding, and follow BSH vitamin K / PCC reversal protocol.`;
  } else if (ev.ttrPct !== null && complete) {
    if (ev.ttrPct < 65) {
      riskBand = 'poor-anticoagulation-control';
      recommendedAction = `Poor warfarin control (TTR ${ev.ttrPct}% < 65%; NICE NG196) — address adherence/interactions and evaluate switch to DOAC if eligible.`;
    } else {
      riskBand = 'adequate-anticoagulation-control';
      recommendedAction = `Adequate anticoagulation control (TTR ${ev.ttrPct}% >= 65%; latest INR ${ev.latestInr}) — continue warfarin and routine INR monitoring.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.ttrPct,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

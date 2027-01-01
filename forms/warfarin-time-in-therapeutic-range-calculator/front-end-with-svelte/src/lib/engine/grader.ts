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
  } else if (ev.impossible) {
    recommendedAction =
      'More INR results in range than tests taken, which is impossible — correct the counts.';
  } else if (ev.ttrPct !== null && complete) {
    if (ev.ttrExact! < 65) {
      riskBand = 'poor-anticoagulation-control';
      recommendedAction = `Poor warfarin control (TTR ${ev.ttrPct}% < 65%; NICE NG196) — address adherence/interactions and evaluate switch to DOAC if eligible.`;
    } else if (ev.inrOutside) {
      recommendedAction = `TTR ${ev.ttrPct}% is 65% or more, but the latest INR ${ev.latestInr} is outside both usual target ranges (2.0–3.0 and 2.5–3.5) — not classified as adequate; check the patient's target, dose, adherence and interactions, and recheck the INR.`;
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

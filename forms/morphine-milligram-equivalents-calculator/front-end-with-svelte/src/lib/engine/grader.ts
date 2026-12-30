import type { AssessmentData, GradingResult } from './types.js';

import { evaluateMme } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateMme(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.totalMme !== null) {
    if (ev.totalMme >= 90) {
      riskBand = 'high-overdose-risk-90-plus';
      recommendedAction = `High daily opioid burden (${ev.totalMme} >= 90 MME/day) — specialist pain review, take-home naloxone, and collaborative slow tapering; avoid abrupt cessation.`;
    } else if (ev.totalMme >= 50) {
      riskBand = 'elevated-risk-50-to-89';
      recommendedAction = `Elevated opioid burden (${ev.totalMme} MME/day; 50–89) — reassess benefit vs harm, co-prescribe naloxone, and optimize non-opioid analgesia.`;
    } else if (complete) {
      riskBand = 'lower-opioid-burden';
      recommendedAction = `Lower daily opioid exposure (${ev.totalMme} < 50 MME/day) — maintain lowest effective dose for shortest necessary duration and review regularly.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.totalMme,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

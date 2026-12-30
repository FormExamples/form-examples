import type { AssessmentData, GradingResult } from './types.js';

import { evaluateHollidaySegar } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateHollidaySegar(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.mlPerHr !== null && complete) {
    if (ev.restriction === 'two-thirds') {
      riskBand = 'restricted-maintenance-rate';
      recommendedAction = `Restricted (2/3) maintenance rate: ${ev.mlPerHr} mL/hr (${ev.mlPerDay} mL/24h) of isotonic crystalloid per NICE NG29 — check electrolytes at 12–24 hours.`;
    } else {
      riskBand = 'standard-maintenance-rate';
      recommendedAction = `Standard Holliday-Segar 4-2-1 maintenance rate: ${ev.mlPerHr} mL/hr (${ev.mlPerDay} mL/24h) — prescribe isotonic fluid (avoid hypotonic 0.18% NaCl) per NICE NG29.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.mlPerHr,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

import type { AssessmentData, GradingResult } from './types.js';

import { evaluateInfusion } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateInfusion(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.mlPerHr !== null && complete) {
    if (ev.highAlert === 'yes') {
      riskBand = 'high-alert-double-check-required';
      recommendedAction = `Program smart pump at ${ev.mlPerHr} mL/hr (${ev.concMcgPerMl} mcg/mL) ONLY after independent second-practitioner verification and DERS limit check.`;
    } else {
      riskBand = 'standard-infusion-rate';
      recommendedAction = `Standard continuous infusion rate = ${ev.mlPerHr} mL/hr (${ev.concMcgPerMl} mcg/mL) — confirm pump concentration and line patency.`;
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

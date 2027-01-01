import type { AssessmentData, GradingResult } from './types.js';

import { evaluatePaedDose } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePaedDose(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.singleDoseMg !== null && ev.volumeMl !== null && complete) {
    if (ev.unmeasurable) {
      recommendedAction = `Dose ${ev.singleDoseMg} mg is ${ev.volumeMl} mL, below 0.1 mL, which cannot be measured accurately — do not prescribe from this result; choose a weaker preparation and check the inputs.`;
    } else if (ev.capped) {
      riskBand = 'capped-at-adult-maximum';
      recommendedAction = `Adult ceiling cap applied: prescribe ${ev.singleDoseMg} mg (${ev.volumeMl} mL per dose) — verify against BNFc and double-check units (mg vs mL) with a second practitioner.`;
    } else {
      riskBand = 'weight-based-dose-ready';
      recommendedAction = `Prescribe ${ev.singleDoseMg} mg (${ev.volumeMl} mL per dose) — state both mg and mL on the prescription and supply an oral syringe.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.volumeMl,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

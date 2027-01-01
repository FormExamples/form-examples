import type { AssessmentData, GradingResult } from './types.js';

import { evaluateWinters } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateWinters(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.notAcidotic) {
    recommendedAction = `Not applicable: bicarbonate ${ev.hco3} mmol/L is not below 22, so there is no metabolic acidosis to compensate for. Interpret the blood gas as a whole.`;
  } else if (
    ev.expectedPaco2 !== null &&
    ev.low !== null &&
    ev.high !== null &&
    ev.actualPaco2 !== null
  ) {
    if (ev.actualPaco2 > ev.high) {
      riskBand = 'concomitant-respiratory-acidosis';
      recommendedAction = `Mixed disorder: concomitant primary respiratory acidosis (PaCO2 ${ev.actualPaco2} > ${ev.high} mmHg) — evaluate for respiratory fatigue, opioid/sedative depression, or acute lung pathology.`;
    } else if (ev.actualPaco2 < ev.low) {
      riskBand = 'concomitant-respiratory-alkalosis';
      recommendedAction = `Mixed disorder: concomitant primary respiratory alkalosis (PaCO2 ${ev.actualPaco2} < ${ev.low} mmHg) — consider salicylate toxicity, sepsis, pulmonary embolism, pain, or hepatic failure.`;
    } else if (complete) {
      riskBand = 'appropriate-respiratory-compensation';
      recommendedAction = `Appropriate respiratory compensation for metabolic acidosis (PaCO2 ${ev.actualPaco2} within expected ${ev.low}–${ev.high} mmHg) — pair with Anion Gap & Delta-Delta.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.expectedPaco2,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

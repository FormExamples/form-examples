import type { AssessmentData, GradingResult } from './types.js';

import { evaluateCrCl } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateCrCl(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.crcl !== null) {
    if (ev.crcl < 15) {
      riskBand = 'kidney-failure';
      recommendedAction =
        'CrCl < 15 mL/min (kidney failure) — avoid contraindicated agents (e.g. dabigatran, rivaroxaban, metformin, NSAIDs) and consult renal pharmacist.';
    } else if (ev.crcl < 30) {
      riskBand = 'severe-impairment';
      recommendedAction =
        'Severe renal impairment (CrCl 15–29 mL/min) — mandatory renal dose adjustments (LMWH, DOACs, antimicrobials, opioids).';
    } else if (ev.crcl < 60) {
      riskBand = 'moderate-impairment';
      recommendedAction =
        'Moderate renal impairment (CrCl 30–59 mL/min) — check BNF/formulary renal dosing thresholds (especially DOACs at <50 mL/min).';
    } else if (complete) {
      riskBand = 'normal-or-mild';
      recommendedAction =
        'CrCl >= 60 mL/min — standard adult dosing applies for most renally cleared medications; monitor renal trends.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.crcl,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

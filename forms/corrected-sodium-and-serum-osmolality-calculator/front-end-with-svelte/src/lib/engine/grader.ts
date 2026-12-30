import type { AssessmentData, GradingResult } from './types.js';

import { evaluateElectrolytes } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateElectrolytes(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.correctedNa !== null) {
    if (
      (ev.osmGap !== null && ev.osmGap > 10) ||
      ev.correctedNa < 125 ||
      ev.correctedNa > 155 ||
      (ev.calcOsm !== null && ev.calcOsm > 320)
    ) {
      riskBand = 'critical-dysnatraemia-or-osmolar-gap';
      recommendedAction =
        'Critical electrolyte or osmolar abnormality — initiate urgent senior medical/toxicology/ICU management with strict correction-rate guardrails.';
    } else if (
      ev.correctedNa < 135 ||
      ev.correctedNa > 145 ||
      (ev.calcOsm !== null && (ev.calcOsm < 275 || ev.calcOsm > 295))
    ) {
      riskBand = 'abnormal-sodium-or-osmolality';
      recommendedAction =
        'Mild-to-moderate dysnatraemia or osmolality abnormality — evaluate volume status, glucose control, and urine osmolality/sodium.';
    } else if (complete) {
      riskBand = 'normal-electrolytes-and-osmolality';
      recommendedAction =
        'Corrected sodium (135–145 mmol/L), calculated osmolality (275–295 mOsm/kg), and osmolar gap (<= 10) are within normal reference ranges.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.correctedNa,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

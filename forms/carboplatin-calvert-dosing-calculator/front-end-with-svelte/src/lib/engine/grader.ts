import type { AssessmentData, GradingResult } from './types.js';

import { evaluateCalvert } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateCalvert(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.doseMg !== null && ev.rawGfr !== null && complete) {
    if (ev.rawGfr < 20) {
      riskBand = 'severe-renal-hold-review';
      recommendedAction = `GFR < 20 mL/min (calculated ${ev.doseMg} mg) — HOLD carboplatin pending consultant oncologist & oncology pharmacist review.`;
    } else if (ev.gfrCapped) {
      riskBand = 'capped-at-gfr-125-limit';
      recommendedAction = `FDA/GOG 125 mL/min GFR cap applied: prescribe ${ev.doseMg} mg after independent SACT oncology pharmacist verification.`;
    } else {
      riskBand = 'standard-calvert-dose';
      recommendedAction = `Standard Calvert carboplatin dose = ${ev.doseMg} mg — verify FBC (ANC/platelets), independent SACT double-check, and antiemetic protocol.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.doseMg,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

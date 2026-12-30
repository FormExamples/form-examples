import type { AssessmentData, GradingResult } from './types.js';

import { evaluateLipids } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateLipids(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.ldlMmol !== null) {
    if (ev.ldlMmol >= 4.9) {
      riskBand = 'very-high-ldl-fh-screen';
      recommendedAction = `Very high LDL-C (${ev.ldlMmol} >= 4.9 mmol/L) — evaluate for Familial Hypercholesterolaemia and initiate high-intensity statin therapy per NICE NG238 / AHA.`;
    } else if (ev.ldlMmol >= 3.0) {
      riskBand = 'elevated-ldl';
      recommendedAction = `Elevated LDL-C (${ev.ldlMmol} mmol/L; Non-HDL-C ${ev.nonHdlMmol} mmol/L) — compute 10-year CVD risk (QRISK3 / SCORE2 / PREVENT) to guide statin therapy.`;
    } else if (complete) {
      riskBand = 'optimal-or-near-optimal-ldl';
      recommendedAction = `Optimal / near-optimal LDL-C (${ev.ldlMmol} < 3.0 mmol/L; Non-HDL-C ${ev.nonHdlMmol} mmol/L) — note lower targets (LDL <= 1.8–2.0 mmol/L) apply in established ASCVD.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.ldlMmol,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

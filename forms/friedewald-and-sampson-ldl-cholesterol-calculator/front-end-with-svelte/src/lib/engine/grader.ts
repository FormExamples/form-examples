import type { AssessmentData, GradingResult } from './types.js';

import { evaluateLipids } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateLipids(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.withheldReason === 'hdl-not-below-total') {
    recommendedAction =
      'LDL-C not calculated: HDL cholesterol is not below total cholesterol, which is impossible — check both results and their units.';
  } else if (ev.withheldReason === 'triglycerides-above-sampson-limit') {
    recommendedAction = `LDL-C not calculated: triglycerides ${ev.tgMmol} mmol/L exceed the 800 mg/dL (9.03 mmol/L) limit of the Sampson equation — use non-HDL-C (${ev.nonHdlMmol} mmol/L) or a direct LDL-C assay.`;
  } else if (ev.withheldReason === 'non-positive-ldl') {
    recommendedAction = `LDL-C not calculated: the equation gives zero or less, which is not a real value — check the results or request a direct LDL-C assay (non-HDL-C ${ev.nonHdlMmol} mmol/L).`;
  } else if (ev.ldlExact !== null) {
    if (ev.ldlExact >= 4.9) {
      riskBand = 'very-high-ldl-fh-screen';
      recommendedAction = `Very high LDL-C (${ev.ldlMmol} >= 4.9 mmol/L) — evaluate for Familial Hypercholesterolaemia and initiate high-intensity statin therapy per NICE NG238 / AHA.`;
    } else if (ev.ldlExact >= 3.0) {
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

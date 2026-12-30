import type { AssessmentData, GradingResult } from './types.js';

import { evaluateSchwartz } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateSchwartz(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.egfr !== null) {
    if (ev.egfr < 30) {
      riskBand = 'kdigo-g4-g5-severe-ckd';
      recommendedAction = `KDIGO G4–G5 severe paediatric renal impairment (eGFR ${ev.egfr} < 30) — urgent Paediatric Nephrology management, anaemia/CKD-MBD workup, and strict renal dose adjustment.`;
    } else if (ev.egfr < 60) {
      riskBand = 'kdigo-g3-moderate-ckd';
      recommendedAction = `KDIGO G3 moderate reduction (eGFR ${ev.egfr}; 30–59) — refer to Paediatric Nephrology, monitor BP/proteinuria/growth, and verify BNFc renal drug dosing.`;
    } else if (ev.egfr < 90) {
      riskBand = 'kdigo-g2-mildly-decreased';
      recommendedAction = `KDIGO G2 mildly decreased eGFR (${ev.egfr}; 60–89) — evaluate urine ACR/PCR, BP centile, and renal ultrasound if persistent.`;
    } else if (complete) {
      riskBand = 'kdigo-g1-normal-paediatric';
      recommendedAction = `Normal paediatric eGFR (>= 90 mL/min/1.73m² for children >= 2 years; note lower physiological GFR in infants < 2 years).`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.egfr,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

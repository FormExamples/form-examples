import type { AssessmentData, GradingResult } from './types.js';

import { evaluateHomaIr } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateHomaIr(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.homaIr !== null && complete) {
    if (ev.fastingConfirmed === 'no') {
      riskBand = 'non-fasting-repeat-required';
      recommendedAction =
        'Non-fasting sample — HOMA-IR cannot be interpreted reliably; repeat strictly after an 8–12 hour fast.';
    } else if (ev.homaIr >= 2.9) {
      riskBand = 'significant-insulin-resistance';
      recommendedAction = `Significant insulin resistance (HOMA-IR ${ev.homaIr} >= 2.9) — screen with HbA1c, lipid panel, and MASLD/FIB-4, and initiate intensive diet/exercise metabolic intervention.`;
    } else if (ev.homaIr >= 1.9) {
      riskBand = 'early-insulin-resistance';
      recommendedAction = `Early / borderline insulin resistance (HOMA-IR ${ev.homaIr} 1.9–2.89) — optimize physical activity, visceral adiposity, and sleep; monitor HbA1c.`;
    } else {
      riskBand = 'normal-insulin-sensitivity';
      recommendedAction = `Normal insulin sensitivity (HOMA-IR ${ev.homaIr} < 1.9) — continue routine metabolic health maintenance.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.homaIr,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

import type { AssessmentData, GradingResult } from './types.js';

import { evaluateNeonateWeightLoss } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateNeonateWeightLoss(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.lossPct !== null) {
    if (ev.lossPct >= 12.0) {
      riskBand = 'critical-weight-loss-12-plus';
      recommendedAction = `CRITICAL newborn weight loss (${ev.lossPct}% >= 12%) — same-day paediatric admission/review, check Na+/glucose/bilirubin, and initiate supervised supplementation.`;
    } else if (ev.lossPct >= 10.0) {
      riskBand = 'significant-weight-loss-10-to-11-9';
      recommendedAction = `Significant weight loss (${ev.lossPct}%; >= 10% NICE NG75 threshold) — urgent clinical & feeding assessment, review wet/dirty nappies, and re-weigh in 24–48 hours.`;
    } else if (ev.lossPct >= 7.0) {
      riskBand = 'borderline-feeding-review-7-to-9-9';
      recommendedAction = `Borderline weight loss (${ev.lossPct}%; 7.0–9.9%) — perform proactive observed breastfeeding/feeding assessment and schedule early repeat weigh.`;
    } else if (ev.notRegained) {
      recommendedAction = `Birth weight not regained after 3 weeks (${ev.lossPct}% below) — not classified as expected: assess feeding and the baby, and re-weigh (NICE NG75).`;
    } else if (complete) {
      riskBand = 'expected-physiological-range';
      recommendedAction = `Within expected physiological postnatal weight range (change: ${ev.lossPct >= 0 ? '-' : '+'}${Math.abs(ev.lossPct)}%) — continue routine midwifery follow-up (expect return to birth weight by 2–3 weeks).`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.lossPct,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

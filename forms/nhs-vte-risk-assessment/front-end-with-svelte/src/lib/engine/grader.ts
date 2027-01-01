import type { AssessmentData, GradingResult } from './types.js';

import { evaluateNhsVte } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateNhsVte(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  // Patient-related factors alone do not indicate prophylaxis for a medical
  // patient without significantly reduced mobility.
  const atRisk = ev.vteRiskCount > 0 && !ev.medicalNotReducedMobility;

  if (atRisk && ev.bleedRiskCount > 0) {
    riskBand = 'mechanical-prophylaxis-bleeding-risk';
    score = ev.vteRiskCount;
    recommendedAction =
      'High VTE risk WITH bleeding contraindication — withhold pharmacological LMWH, use mechanical prophylaxis (IPC / anti-embolism stockings if safe), and review daily.';
  } else if (atRisk && complete) {
    riskBand = 'pharmacological-prophylaxis-indicated';
    score = ev.vteRiskCount;
    recommendedAction =
      'Thrombosis risk outweighs bleeding risk (NICE NG89) — prescribe pharmacological VTE prophylaxis (LMWH) within 14 hours of admission and reassess at 24 hours.';
  } else if (complete) {
    riskBand = 'low-vte-risk-no-prophylaxis';
    score = ev.vteRiskCount;
    recommendedAction =
      ev.medicalNotReducedMobility && ev.patientRiskFactors
        ? 'Low VTE risk — a medical patient not expected to have significantly reduced mobility needs no further assessment (Department of Health VTE tool, NICE NG89); pharmacological prophylaxis not routinely required. Reassess if mobility or condition changes; a surgical patient must still be assessed.'
        : 'Low VTE risk — pharmacological prophylaxis not routinely required; encourage early mobilization, hydration, and reassess if clinical condition changes.';
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

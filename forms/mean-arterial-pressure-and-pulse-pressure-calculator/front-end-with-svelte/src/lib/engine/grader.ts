import type { AssessmentData, GradingResult } from './types.js';

import { evaluateHaemodynamics } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateHaemodynamics(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.impossible) {
    recommendedAction = `Diastolic ${ev.dbp} mmHg is not below systolic ${ev.sbp} mmHg, which is impossible — repeat the measurement and check the entries.`;
  } else if (
    ev.hypotension ||
    (ev.mapExact !== null && ev.mapExact < 65) ||
    (ev.shockIndex !== null && ev.shockIndex >= 0.9)
  ) {
    riskBand = 'haemodynamic-instability-shock';
    recommendedAction =
      'Haemodynamic instability (systolic BP < 90 mmHg, MAP < 65 mmHg or Shock Index >= 0.90) — immediate senior escalation, fluid/blood resuscitation, and vasopressor readiness.';
  } else if (ev.mapExact !== null) {
    if (ev.severeHypertension || ev.mapExact > 110) {
      riskBand = 'hypertensive-elevation';
      recommendedAction = `Raised blood pressure (${ev.sbp}/${ev.dbp} mmHg, MAP ${ev.mapMmHg} mmHg) — screen for end-organ hypertensive emergency symptoms (chest pain, neurology, AKI, papilloedema).`;
    } else if (ev.narrowPulse) {
      recommendedAction = `Narrow pulse pressure (${ev.pulsePressure} mmHg, below a quarter of systolic) — not classified as normal; assess for low-output states and recheck.`;
    } else if (complete) {
      riskBand = 'normal-perfusion';
      recommendedAction = `Normal perfusion pressure (MAP ${ev.mapMmHg} mmHg; Shock Index ${ev.shockIndex}) — continue routine observation.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.mapMmHg,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

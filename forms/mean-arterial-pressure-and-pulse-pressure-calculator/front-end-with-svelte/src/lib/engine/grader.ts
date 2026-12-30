import type { AssessmentData, GradingResult } from './types.js';

import { evaluateHaemodynamics } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateHaemodynamics(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.mapMmHg !== null) {
    if (ev.mapMmHg < 65 || (ev.shockIndex !== null && ev.shockIndex >= 0.9)) {
      riskBand = 'haemodynamic-instability-shock';
      recommendedAction =
        'Haemodynamic instability (MAP < 65 mmHg or Shock Index >= 0.90) — immediate senior escalation, fluid/blood resuscitation, and vasopressor readiness.';
    } else if (ev.mapMmHg > 110) {
      riskBand = 'hypertensive-elevation';
      recommendedAction = `Elevated MAP (${ev.mapMmHg} mmHg > 110) — screen for end-organ hypertensive emergency symptoms (chest pain, neurology, AKI, papilloedema).`;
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

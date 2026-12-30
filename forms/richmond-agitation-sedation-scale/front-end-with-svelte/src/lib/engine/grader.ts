import type { AssessmentData, GradingResult } from './types.js';

import { evaluateRass } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateRass(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.rassScore !== null) {
    if (ev.rassScore >= 2) {
      riskBand = 'agitated-or-combative';
      recommendedAction =
        'Agitated/combative (RASS +2 to +4) — immediate safety measures, exclude hypoxia/pain/delirium, and escalate to critical care physician.';
    } else if (ev.rassScore === 1) {
      riskBand = 'restless';
      recommendedAction =
        'Restless (RASS +1) — provide verbal reassurance, assess pain (CPOT) and delirium (CAM-ICU/4AT), and re-evaluate.';
    } else if (ev.rassScore <= -5) {
      riskBand = 'unarousable';
      recommendedAction =
        'Unarousable (RASS -5) — verify airway/ventilation, check neurological signs and sedative infusions; CAM-ICU cannot be performed (UTA).';
    } else if (ev.rassScore <= -3) {
      riskBand = 'moderate-to-deep-sedation';
      recommendedAction =
        'Moderate-to-deep sedation (RASS -3 to -4) — confirm whether deep sedation is clinically mandated; otherwise lighten sedation toward target.';
    } else if (complete) {
      riskBand = 'target-alert-or-light-sedation';
      recommendedAction =
        'Alert/calm or light sedation (RASS -2 to 0) — proceed with routine CAM-ICU/4AT delirium screen and spontaneous awakening/breathing trial.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.rassScore,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

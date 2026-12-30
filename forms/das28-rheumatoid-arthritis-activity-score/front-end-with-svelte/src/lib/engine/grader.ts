import type { AssessmentData, GradingResult } from './types.js';

import { evaluateDas28 } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateDas28(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.das28 !== null) {
    if (ev.das28 > 5.1) {
      riskBand = 'high-disease-activity';
      recommendedAction =
        'High disease activity (DAS28 > 5.1) — treat-to-target escalation required; evaluate biologic/tsDMARD eligibility and reassess in 1–3 months.';
    } else if (ev.das28 > 3.2) {
      riskBand = 'moderate-disease-activity';
      recommendedAction =
        'Moderate disease activity (DAS28 3.2–5.1) — optimize csDMARD dosing/combination or consider targeted therapy per EULAR/NICE NG100.';
    } else if (ev.das28 >= 2.6) {
      riskBand = 'low-disease-activity';
      recommendedAction =
        'Low disease activity (DAS28 2.6–3.2) — acceptable target in long-standing RA; maintain therapy and monitor quarterly.';
    } else if (complete) {
      riskBand = 'remission';
      recommendedAction =
        'Clinical remission (DAS28 < 2.6) — maintain current DMARD regimen and monitor every 3–6 months.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.das28,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

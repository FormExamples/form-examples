import type { AssessmentData, GradingResult } from './types.js';

import { evaluateHbpm } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateHbpm(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if ((ev.maxSbp !== null && ev.maxSbp >= 180) || (ev.maxDbp !== null && ev.maxDbp >= 120)) {
    riskBand = 'severe-hypertension-same-day-review';
    const average =
      ev.avgSbp !== null ? `HBPM avg ${ev.avgSbp}/${ev.avgDbp}, ` : 'diary incomplete, ';
    recommendedAction = `Severe hypertension (${average}peak ${ev.maxSbp ?? '—'}/${ev.maxDbp ?? '—'} mmHg) — urgent same-day assessment for target-organ damage per NICE NG136.`;
  } else if (ev.avgSbp !== null && ev.avgDbp !== null) {
    if (ev.avgSbp >= 150 || ev.avgDbp >= 95) {
      riskBand = 'stage-2-hypertension';
      recommendedAction = `Stage 2 Hypertension (HBPM >= 150/95 mmHg; avg ${ev.avgSbp}/${ev.avgDbp}) — offer antihypertensive drug therapy alongside lifestyle changes and target-organ screening (ECG, U&E, ACR, fundoscopy).`;
    } else if (ev.avgSbp >= 135 || ev.avgDbp >= 85) {
      riskBand = 'stage-1-hypertension';
      recommendedAction = `Stage 1 Hypertension (HBPM 135/85–149/94 mmHg; avg ${ev.avgSbp}/${ev.avgDbp}) — discuss lifestyle modification and offer medication if 10-year CVD risk >= 10%, diabetes, CKD, or target-organ damage.`;
    } else if (complete) {
      riskBand = 'normotensive-hbpm';
      recommendedAction = `Normotensive Home BP average (${ev.avgSbp}/${ev.avgDbp} < 135/85 mmHg) — continue routine preventive BP checks.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.avgSbp,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

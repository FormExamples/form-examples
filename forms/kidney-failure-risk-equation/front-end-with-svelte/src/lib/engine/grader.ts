import type { AssessmentData, GradingResult } from './types.js';
import { evaluateKfre } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateKfre(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.risk5yrPct !== null) {
    if (ev.risk5yrPct >= 5.0) {
      riskBand = 'high-risk';
      recommendedAction = `5-year kidney failure risk ${ev.risk5yrPct}% (2-year ${ev.risk2yrPct}%) — refer to nephrology per NICE NG203 (>=5% 5-year risk).`;
    } else if (ev.uacrHigh) {
      riskBand = 'high-risk';
      recommendedAction = `5-year kidney failure risk ${ev.risk5yrPct}% (2-year ${ev.risk2yrPct}%) is below the KFRE referral threshold, but urine ACR ${ev.uacr} mg/mmol (>=70) is a NICE NG203 referral criterion on its own — refer to nephrology unless the proteinuria is known to be caused by diabetes and already appropriately treated.`;
    } else if (ev.risk5yrPct >= 3.0) {
      riskBand = 'moderate-risk';
      recommendedAction = `5-year kidney failure risk ${ev.risk5yrPct}% (2-year ${ev.risk2yrPct}%) — optimize cardiorenal therapy (ACEi/ARB, SGLT2i) and monitor eGFR/uACR every 3–6 months.`;
    } else {
      riskBand = 'low-risk';
      recommendedAction = `5-year kidney failure risk ${ev.risk5yrPct}% (2-year ${ev.risk2yrPct}%) — manage in primary care with annual eGFR/uACR and BP/lipid control.`;
    }
  }
  if (ev.risk5yrPct === null && ev.uacrHigh) {
    recommendedAction = `KFRE not calculated, but urine ACR ${ev.uacr} mg/mmol (>=70) is a NICE NG203 referral criterion — refer to nephrology unless the proteinuria is known to be caused by diabetes and already appropriately treated.`;
  }
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.risk5yrPct,
    twoYearRiskPct: ev.risk2yrPct,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

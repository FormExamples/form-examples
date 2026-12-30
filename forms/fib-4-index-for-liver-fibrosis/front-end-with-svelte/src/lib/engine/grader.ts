import type { AssessmentData, GradingResult } from './types.js';
import { evaluateFib4 } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateFib4(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.fib4 !== null) {
    if (ev.fib4 > 2.67) {
      riskBand = 'high-risk-fibrosis';
      recommendedAction =
        'High probability of advanced fibrosis (FIB-4 > 2.67) — refer to hepatology for FibroScan and specialist liver assessment.';
    } else if (ev.fib4 >= ev.lowCutoff) {
      riskBand = 'indeterminate';
      recommendedAction = `Indeterminate fibrosis risk (${ev.lowCutoff}–2.67) — perform second-tier ELF test or transient elastography (FibroScan).`;
    } else {
      riskBand = 'low-risk-fibrosis';
      recommendedAction = `Low probability of advanced fibrosis (< ${ev.lowCutoff}) — manage metabolic/lifestyle risk factors in primary care and repeat FIB-4 in 1–3 years.`;
    }
  }
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.fib4,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

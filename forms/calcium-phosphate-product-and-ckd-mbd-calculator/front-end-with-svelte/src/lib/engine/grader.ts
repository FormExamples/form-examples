import type { AssessmentData, GradingResult } from './types.js';

import { evaluateCaPo4 } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateCaPo4(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.productMmol2 !== null && ev.caMmol !== null && ev.po4Mmol !== null) {
    if (ev.productMmol2 > 4.4) {
      riskBand = 'high-vascular-calcification-risk';
      recommendedAction = `Elevated Ca × PO4 product (${ev.productMmol2} > 4.4 mmol²/L²; ${ev.productMg2} mg²/dL²) — prioritize phosphate lowering with non-calcium binders and review PTH/vitamin D therapy per KDIGO CKD-MBD.`;
    } else if (ev.po4Mmol > 1.5 || ev.po4Mmol < 0.8 || ev.caMmol > 2.6 || ev.caMmol < 2.1) {
      riskBand = 'individual-mineral-abnormality';
      recommendedAction = `Ca × PO4 product (${ev.productMmol2} mmol²/L²) is <= 4.4, but individual calcium (${ev.caMmol}) or phosphate (${ev.po4Mmol}) is outside target — adjust CKD-MBD regimen per KDIGO 2017 trends.`;
    } else if (complete) {
      riskBand = 'within-ckd-mbd-targets';
      recommendedAction = `Corrected calcium, phosphate, and Ca × PO4 product (${ev.productMmol2} mmol²/L²) are within KDIGO CKD-MBD targets — continue serial monitoring.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.productMmol2,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

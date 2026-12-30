import type { AssessmentData, GradingResult } from './types.js';

import { evaluateApri } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateApri(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.apri !== null) {
    if (ev.apri >= 2.0) {
      riskBand = 'high-probability-cirrhosis';
      recommendedAction = `High probability of cirrhosis (APRI ${ev.apri} >= 2.0; WHO viral hepatitis cutoff) — prioritize hepatology referral, antiviral therapy, and HCC/variceal screening.`;
    } else if (ev.apri >= 1.5) {
      riskBand = 'significant-fibrosis-likely';
      recommendedAction = `Significant hepatic fibrosis likely (APRI ${ev.apri}; 1.5–1.99) — arrange FibroScan / specialist hepatology evaluation.`;
    } else if (ev.apri >= 0.5) {
      riskBand = 'indeterminate-fibrosis';
      recommendedAction = `Indeterminate fibrosis range (APRI ${ev.apri}; 0.5–1.49) — pair with FIB-4 and second-tier elastography (FibroScan).`;
    } else if (complete) {
      riskBand = 'low-probability-fibrosis';
      recommendedAction = `Low probability of significant fibrosis/cirrhosis (APRI ${ev.apri} < 0.50) — routine follow-up and modifiable liver-risk reduction.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.apri,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

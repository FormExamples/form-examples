import type { AssessmentData, GradingResult } from './types.js';

import { evaluateApri } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateApri(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  // WHO 2024 hepatitis B cut-offs: APRI > 0.5 significant fibrosis, > 1.0 cirrhosis.
  if (ev.apriExact !== null) {
    if (ev.apriExact > 1.0) {
      riskBand = 'high-probability-cirrhosis';
      recommendedAction = `APRI ${ev.apri} > 1.0, the WHO 2024 cut-off for cirrhosis (F4) — interpret with clinical findings; prioritize hepatology referral, antiviral therapy, and HCC/variceal surveillance.`;
    } else if (ev.apriExact > 0.5) {
      riskBand = 'significant-fibrosis-likely';
      recommendedAction = `APRI ${ev.apri} > 0.5, the WHO 2024 cut-off for significant fibrosis (F2 or above) — assess for antiviral therapy and arrange FibroScan / hepatology review.`;
    } else if (complete) {
      riskBand = 'low-probability-fibrosis';
      recommendedAction = `APRI ${ev.apri}, not above the WHO 2024 significant-fibrosis cut-off of 0.5 — this does not exclude fibrosis; routine follow-up and modifiable liver-risk reduction.`;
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

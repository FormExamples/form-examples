import type { AssessmentData, GradingResult } from './types.js';

import { evaluatePasi } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePasi(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.pasi !== null) {
    if (ev.pasi >= 10.0) {
      riskBand = 'severe-psoriasis';
      recommendedAction =
        'Severe plaque psoriasis (PASI >= 10.0) — refer to dermatology for phototherapy, systemic therapy, or biologic evaluation (combine with DLQI).';
    } else if (ev.pasi >= 5.0) {
      riskBand = 'moderate-psoriasis';
      recommendedAction =
        'Moderate plaque psoriasis (PASI 5.0–9.9) — optimize potent topical therapy, review DLQI impact, and consider dermatology referral / phototherapy.';
    } else if (complete) {
      riskBand = 'mild-psoriasis';
      recommendedAction =
        'Mild plaque psoriasis (PASI < 5.0) — manage with emollients and targeted topical corticosteroids/vitamin D analogues.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.pasi,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

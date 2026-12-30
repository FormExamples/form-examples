import type { AssessmentData, GradingResult } from './types.js';

import { evaluateMaddrey } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateMaddrey(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.mdf !== null) {
    if (ev.mdf >= 32) {
      riskBand = 'severe-alcoholic-hepatitis';
      recommendedAction =
        'Severe alcoholic hepatitis (mDF >= 32) — high short-term mortality; complete infection screen, optimize nutrition/thiamine, and assess for prednisolone + Day-7 Lille response.';
    } else if (complete) {
      riskBand = 'non-severe-alcoholic-hepatitis';
      recommendedAction =
        'Non-severe alcoholic hepatitis (mDF < 32) — corticosteroids not indicated; prioritize alcohol abstinence support, nutritional therapy, and thiamine.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.mdf,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

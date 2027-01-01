import type { AssessmentData, GradingResult } from './types.js';

import { evaluatePackYears } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePackYears(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.contradictory) {
    recommendedAction =
      'Smoking status "never" contradicts the smoking amounts recorded — confirm the history before assessing screening eligibility.';
  } else if (ev.packYears !== null && complete) {
    if (ev.ldctEligible) {
      riskBand = 'ldct-screening-eligible';
      recommendedAction = `High cumulative exposure (${ev.packYears} pack-years) AND meets USPSTF LDCT screening criteria — offer annual low-dose chest CT plus smoking cessation support.`;
    } else if ((ev.packYearsRaw ?? 0) >= 10) {
      riskBand = 'moderate-heavy-exposure';
      recommendedAction = `Significant cumulative tobacco exposure (${ev.packYears} pack-years) — offer smoking cessation, evaluate COPD/spirometry if symptomatic, and optimize cardiovascular risk.`;
    } else {
      riskBand = 'low-or-no-exposure';
      recommendedAction = `Low or zero cumulative pack-year exposure (${ev.packYears} pack-years) — reinforce tobacco abstinence and routine preventive care.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.packYears,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

import type { AssessmentData, GradingResult } from './types.js';

import { evaluateBasdai } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateBasdai(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.basdai !== null) {
    if (ev.basdai >= 7.0) {
      riskBand = 'severe-disease-activity';
      recommendedAction =
        'Severe axial SpA activity (BASDAI >= 7.0) — urgent rheumatology review, optimize NSAID/physiotherapy, and escalate to biologic/targeted synthetic DMARD.';
    } else if (ev.basdai >= 4.0) {
      riskBand = 'active-disease-biologic-threshold';
      recommendedAction =
        'Active disease (BASDAI 4.0–6.9; meets NICE TA383 threshold >= 4.0) — review NSAID trial response, spinal pain VAS, and biologic eligibility.';
    } else if (complete) {
      riskBand = 'low-disease-activity';
      recommendedAction =
        'Low axial SpA disease activity (BASDAI < 4.0) — continue structured spinal physiotherapy and routine monitoring.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.basdai,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateFmla } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateFmla(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.providerSigned === 'no') {
    riskBand = 'incomplete-unsigned';
    score = ev.qualifyingCategories;
    recommendedAction =
      'Certification is incomplete without healthcare provider signature; employer may issue a 7-day cure notice under 29 CFR 825.305(c).';
  } else if (complete && ev.leaveScheduleType === 'none' && ev.qualifyingCategories > 0) {
    riskBand = 'not-qualifying-condition';
    score = ev.qualifyingCategories;
    recommendedAction =
      'No leave is certified as needed, so this certification does not support FMLA leave. If leave is needed, ask the provider to clarify the schedule, frequency and duration (29 CFR 825.307).';
  } else if (complete && ev.qualifyingCategories > 0 && ev.unableEssentialFunctions === 'yes') {
    riskBand = 'certified-serious-condition';
    score = ev.qualifyingCategories;
    recommendedAction =
      'Certification supports a qualifying FMLA serious health condition preventing essential job functions; return to employee/HR within 15 calendar days.';
  } else if (complete) {
    riskBand = 'not-qualifying-condition';
    score = ev.qualifyingCategories;
    recommendedAction =
      'Medical facts recorded do not establish a qualifying FMLA serious health condition or inability to perform essential functions.';
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

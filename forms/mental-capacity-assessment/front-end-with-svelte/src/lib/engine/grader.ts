import type { AssessmentData, GradingResult } from './types.js';
import { evaluateMca } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateMca(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.practicableStepsTaken === 'no') {
    riskBand = 'defer-support-needed';
    score = ev.failedFunctional;
    recommendedAction =
      'Defer final determination until all practicable steps to support capacity have been taken (MCA s.1(3)).';
  } else if (
    ev.failedFunctional > 0 &&
    ev.impairmentPresent === 'yes' &&
    ev.causativeNexus === 'yes'
  ) {
    riskBand = 'lacks-capacity';
    score = ev.failedFunctional;
    recommendedAction =
      'Person lacks capacity for this specific decision; proceed under MCA s.4 best-interests framework (and verify any valid ADRT/LPA).';
  } else if (complete && ev.failedFunctional > 0) {
    // Not the MCA's lack of capacity, but not an informed choice either.
    score = ev.failedFunctional;
    recommendedAction =
      'The person could not do all four parts of the functional test, but this is not attributed to an impairment of the mind or brain, so the Mental Capacity Act does not treat them as lacking capacity. Do not take this as an informed choice: check the diagnostic assessment, look for coercion or undue influence, and seek safeguarding or legal advice.';
  } else if (complete) {
    riskBand = 'has-capacity';
    score = 0;
    recommendedAction =
      'Person has capacity to make this specific decision (presumption of capacity upheld); respect their informed choice.';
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

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // Since 2 June 2026 (UK Supreme Court, UKSC 2025/0042) there is no "acid test":
  // supervision and no freedom to leave are relevant factors, not a decision. DoLS
  // needs a person who lacks capacity, so the total alone never decides.
  const dols = data?.dols;
  const applies =
    dols?.lacksCapacityForCare === 'yes' &&
    dols?.continuousSupervision === 'yes' &&
    dols?.notFreeToLeave === 'yes';
  if (applies && dols?.alreadyDeprivedUrgent === 'yes') {
    riskBand = 'urgent-and-standard-dols-required';
    recommendedAction =
      'Possible deprivation of liberty that is already occurring — if on weighing all the factors the person is deprived of liberty, or there is doubt, the Managing Authority grants a 7-day Urgent Authorisation and submits Standard Authorisation Form 1 to the Supervisory Body. No single factor decides.';
  } else if (applies) {
    riskBand = 'standard-dols-request-required';
    recommendedAction =
      'Possible deprivation of liberty — weigh the type, duration, effects, manner and purpose of the restrictions, any objection and whether there is valid consent; if the person is deprived of liberty, or there is doubt, request a Standard Authorisation (Form 1) and inform family and IMCA.';
  } else if (complete) {
    riskBand = 'dols-not-triggered-review-restrictions';
    recommendedAction =
      dols?.lacksCapacityForCare === 'no'
        ? 'The person has capacity: DoLS cannot be used. Do not restrict them without their consent.'
        : 'These answers do not point to a deprivation of liberty — document the least restrictive care plan and reassess if the restrictions or objections change.';
  }
  const score = !complete && riskBand === '' ? null : ev.totalScore;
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

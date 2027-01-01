import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // Outside the automatic routes the disability must be enduring (reg. 4(2)(f)).
  const bb = data?.bb;
  const notEnduring = bb?.automaticEligibility !== 'yes' && bb?.enduringThreeYears === 'no';
  if (complete && ev.totalScore >= 6 && !notEnduring) {
    riskBand = 'eligible-for-blue-badge';
    recommendedAction =
      'Meets UK Department for Transport Blue Badge eligibility criteria (automatic or subject-to-further-assessment physical/hidden disability) \u2014 recommend 3-year Blue Badge issue.';
  } else if (complete && ev.totalScore >= 3) {
    riskBand = 'expert-mobility-assessment-needed';
    recommendedAction =
      'Borderline or short-term (<3 year) condition \u2014 arrange Independent Mobility Assessment (IMA) by OT/physiotherapist and verify enduring clinical prognosis.';
  } else if (complete) {
    riskBand = 'does-not-meet-criteria';
    recommendedAction =
      'Does not meet statutory DfT Blue Badge substantial/enduring criteria \u2014 provide appeal/review rights and local community transport signposting.';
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

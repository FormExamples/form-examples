import type {
  AssessmentData,
  FiredRule,
  GradingResult,
  ManagementAction,
  ResultClass,
  Status
} from './types';
import { classificationRules, reviewReasons } from './cervical-screening-rules';
import { detectFlaggedIssues } from './flagged-issues';

export function computeStatus(d: AssessmentData, resultClass: ResultClass): Status {
  if (resultClass === 'pending' || resultClass === 'hpv-positive-cytology-pending')
    return 'incomplete';
  return reviewReasons(d).length ? 'incomplete' : 'complete';
}

/**
 * Pure function: compute the full cervical-screening classification for the
 * supplied screening data, applying the gated first-match classification
 * cascade in `classificationRules`. This is a result-classification outcome,
 * NOT a numeric score, cut-off, or band table.
 *
 * Follow the review, eligibility, adequacy and result gates in spec §4.
 */
export function calculateGrade(data: AssessmentData): GradingResult {
  const timestamp = new Date().toISOString();

  // The final pending rule always matches.
  const winner = classificationRules.find((rule) => rule.evaluate(data))!;

  const resultClass: ResultClass = winner.resultClass;
  const managementAction: ManagementAction = winner.managementAction;
  const status = computeStatus(data, resultClass);

  const firedRules: FiredRule[] = [
    {
      id: winner.id,
      category: winner.category,
      resultClass: winner.resultClass,
      managementAction: winner.managementAction,
      description: winner.description
    }
  ];

  return {
    resultClass,
    managementAction,
    status,
    firedRules,
    flaggedIssues: detectFlaggedIssues(data, { resultClass, managementAction, status }),
    timestamp
  };
}

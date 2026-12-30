import type { AssessmentData, GradingResult } from './types.js';
import { evaluatePecarn } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePecarn(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.highCount > 0) {
    riskBand = 'high-risk-ct-recommended';
    recommendedAction = 'Head CT recommended (~4.3-4.4% risk of clinically important TBI).';
  } else if (ev.intCount > 0) {
    riskBand = 'intermediate-obs-or-ct';
    recommendedAction =
      'Intermediate risk (~0.9% ciTBI) — ED observation vs CT based on clinical trajectory, multiple findings, and shared decision-making.';
  } else if (complete) {
    riskBand = 'very-low-risk-no-ct';
    recommendedAction =
      'Very low risk (<0.02-0.05% ciTBI) — head CT NOT recommended; discharge with written head-injury return precautions.';
  }
  const score = !complete && riskBand === '' ? null : ev.score;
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

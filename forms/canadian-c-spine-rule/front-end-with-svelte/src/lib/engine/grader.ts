import type { AssessmentData, GradingResult } from './types.js';
import { evaluateCSpine } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateCSpine(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.highRiskCount > 0) {
    riskBand = 'imaging-indicated';
    score = ev.highRiskCount * 2;
    recommendedAction =
      'High-risk factor present — DO NOT test neck rotation; maintain immobilization and obtain cervical spine imaging.';
  } else if (complete && ev.lowRiskPresent === 0) {
    riskBand = 'imaging-indicated';
    score = 1;
    recommendedAction =
      'No low-risk factor present to safely assess neck rotation — obtain cervical spine imaging.';
  } else if (ev.lowRiskPresent > 0 && ev.canRotate45Degrees === 'no') {
    riskBand = 'imaging-indicated';
    score = 1;
    recommendedAction =
      'Unable to actively rotate neck 45 degrees left and right — obtain cervical spine imaging.';
  } else if (complete && ev.lowRiskPresent > 0 && ev.canRotate45Degrees === 'yes') {
    riskBand = 'no-imaging-indicated';
    score = 0;
    recommendedAction =
      'Canadian C-Spine Rule negative — cervical spine may be clinically cleared without imaging (alert, stable GCS 15 patient), provided no exclusion criterion applies.';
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

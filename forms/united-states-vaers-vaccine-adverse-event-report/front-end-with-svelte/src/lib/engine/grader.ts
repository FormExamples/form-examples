import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 4) {
    riskBand = 'mandatory-urgent-vaers-report';
    recommendedAction =
      'SERIOUS ADVERSE EVENT (21 CFR 600.80 / VAERS Table of Reportable Events) \u2014 submit urgent VAERS report immediately, preserve vaccine lot records, and notify local health department / pharmacovigilance.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'standard-vaers-report';
    recommendedAction =
      'Medically attended adverse event following immunization \u2014 submit standard VAERS report and counsel patient on future vaccination precautions.';
  } else if (complete) {
    riskBand = 'non-serious-local-reaction';
    recommendedAction =
      'Non-serious expected reactogenicity (e.g. mild injection-site soreness/low-grade fever) \u2014 optional VAERS submission; provide symptomatic care advice.';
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

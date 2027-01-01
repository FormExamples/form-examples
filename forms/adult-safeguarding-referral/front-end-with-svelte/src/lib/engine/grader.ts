import type { AssessmentData, GradingResult } from './types.js';
import { evaluateSafeguarding } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateSafeguarding(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.immediateDanger === 'yes') {
    riskBand = 'immediate-emergency';
    score = ev.criteriaMet + 3;
    recommendedAction =
      'Immediate emergency protection: call 999, ensure safety, and submit urgent Local Authority s.42 safeguarding referral today.';
  } else if (ev.criteriaMet === 3) {
    riskBand = 'section-42-referral';
    score = 3;
    recommendedAction =
      'All three Care Act 2014 s.42 criteria are met — submit formal Local Authority Adult Safeguarding referral within 24 hours.';
  } else if (complete && ev.riskFactorCount > 0) {
    riskBand = 'early-help-and-support';
    score = ev.criteriaMet;
    recommendedAction =
      'The s.42 threshold is not fully met, but a suspected crime, coercion or risk to others is recorded. Do not close: discuss with the safeguarding lead today, report a suspected crime to the police, and refer others at risk (including children) to the appropriate service.';
  } else if (complete && ev.criteriaMet >= 1) {
    riskBand = 'early-help-and-support';
    score = ev.criteriaMet;
    recommendedAction =
      'Statutory s.42 threshold not fully met; provide care-act support, advocacy, or multi-agency early help and review safety plan.';
  } else if (complete) {
    riskBand = 'no-safeguarding-action';
    score = 0;
    recommendedAction =
      'No safeguarding concern identified; document review and offer routine signposting if helpful.';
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

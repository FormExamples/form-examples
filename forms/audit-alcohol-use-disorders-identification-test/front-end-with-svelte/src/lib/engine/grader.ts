import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 20) {
    riskBand = 'possible-alcohol-dependence';
    recommendedAction =
      'Possible alcohol dependence (WHO AUDIT 20\u201340) \u2014 refer to specialist alcohol services; warn against abrupt unsupervised cessation (withdrawal/seizure risk) and assess CIWA-Ar if withdrawing.';
  } else if (ev.totalScore >= 16) {
    riskBand = 'higher-risk-harmful';
    recommendedAction =
      'Higher-risk / harmful drinking (WHO AUDIT 16\u201319) \u2014 extended brief intervention, alcohol diary, liver health review (FIB-4), and consider community alcohol support.';
  } else if (ev.totalScore >= 8) {
    riskBand = 'increasing-risk-hazardous';
    recommendedAction =
      'Increasing-risk / hazardous drinking (WHO AUDIT 8\u201315) \u2014 deliver structured brief advice (FRAMES) and review low-risk drinking guidelines.';
  } else if (complete) {
    riskBand = 'low-risk-drinking';
    recommendedAction =
      'Low-risk drinking (WHO AUDIT 0\u20137) \u2014 reinforce low-risk habits and alcohol education.';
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

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 9) {
    riskBand = 'ready-for-pacu-discharge';
    recommendedAction =
      'Modified Aldrete >= 9 (and no 0-point domain) \u2014 meets physiological criteria for PACU discharge to ward if pain/PONV controlled.';
  } else if (complete && ev.totalScore >= 7) {
    riskBand = 'continue-pacu-monitoring';
    recommendedAction =
      'Modified Aldrete 7\u20138 \u2014 retain in PACU with ongoing observation and reassess in 15 minutes.';
  } else if (complete) {
    riskBand = 'urgent-anaesthetic-review';
    recommendedAction =
      'Modified Aldrete <= 6 \u2014 NOT safe for PACU discharge; summon anaesthetist immediately and stabilize airway/breathing/circulation.';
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

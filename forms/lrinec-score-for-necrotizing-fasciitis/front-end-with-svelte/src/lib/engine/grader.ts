import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 8) {
    riskBand = 'high-risk-urgent-debridement';
    recommendedAction =
      'LRINEC >= 8 (strongly predictive of necrotizing soft-tissue infection) \u2014 EMERGENCY surgical exploration/debridement, broad-spectrum IV antibiotics + clindamycin, and ICU resuscitation.';
  } else if (ev.totalScore >= 6) {
    riskBand = 'intermediate-risk-surgical-review';
    recommendedAction =
      'LRINEC 6\u20137 (intermediate suspicion for necrotizing fasciitis) \u2014 urgent senior surgical review, serial examination, and early IV antimicrobials; do not delay surgery for imaging if unstable.';
  } else if (complete) {
    riskBand = 'low-lrinec-does-not-exclude';
    recommendedAction =
      'LRINEC <= 5 \u2014 WARNING: a low LRINEC score NEVER excludes necrotizing fasciitis; rely on clinical exam and escalate immediately if severe pain out of proportion or rapid progression develops.';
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

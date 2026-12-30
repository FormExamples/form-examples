import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'severe-pain';
    recommendedAction =
      'Severe ICU pain (CPOT 5\u20138) \u2014 immediate IV analgesia / sedation review, verify endotracheal tube/line safety, and re-assess within 15\u201330 minutes.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'significant-pain';
    recommendedAction =
      'Significant pain threshold met (CPOT >= 3) \u2014 administer analgesic intervention per ICU analgosedation protocol and re-score within 30 minutes.';
  } else if (complete) {
    riskBand = 'no-significant-pain';
    recommendedAction =
      'Below significant-pain threshold (CPOT 0\u20132) \u2014 continue routine ICU pain monitoring before and during procedures.';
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

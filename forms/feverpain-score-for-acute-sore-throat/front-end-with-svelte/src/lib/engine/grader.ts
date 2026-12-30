import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 4) {
    riskBand = 'high-likelihood-immediate-or-backup-abx';
    recommendedAction =
      'FeverPAIN 4\u20135 (62\u201365% streptococcal probability; NICE NG84) \u2014 consider immediate antibiotic prescription (or short back-up prescription) plus analgesia and safety-netting.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'intermediate-backup-antibiotic';
    recommendedAction =
      'FeverPAIN 2\u20133 (34\u201340% streptococcal probability; NICE NG84) \u2014 consider back-up (delayed) antibiotic prescription or no antibiotic with self-care advice.';
  } else if (complete) {
    riskBand = 'low-likelihood-no-antibiotic';
    recommendedAction =
      'FeverPAIN 0\u20131 (13\u201318% streptococcal probability; NICE NG84) \u2014 no antibiotic needed; advise analgesia, fluids, and safety-netting for red flags.';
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

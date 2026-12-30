import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 7) {
    riskBand = 'severe-discomfort';
    recommendedAction =
      'Severe pain/discomfort (7\u201310) \u2014 prompt multimodal analgesia (consider parenteral/intranasal opioid per paediatric formulary), comfort measures, and re-assess within 15\u201330 minutes.';
  } else if (ev.totalScore >= 4) {
    riskBand = 'moderate-pain';
    recommendedAction =
      'Moderate pain (4\u20136) \u2014 administer scheduled/PRN analgesia (paracetamol + ibuprofen/weak opioid as indicated), non-pharmacological comfort, and re-score within 30\u201360 minutes.';
  } else if (ev.totalScore >= 1) {
    riskBand = 'mild-discomfort';
    recommendedAction =
      'Mild discomfort (1\u20133) \u2014 offer non-pharmacological comfort measures and simple analgesia if indicated; re-assess.';
  } else if (complete) {
    riskBand = 'relaxed-comfortable';
    recommendedAction =
      'Relaxed and comfortable (0) \u2014 no acute pain intervention needed; continue routine observations.';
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

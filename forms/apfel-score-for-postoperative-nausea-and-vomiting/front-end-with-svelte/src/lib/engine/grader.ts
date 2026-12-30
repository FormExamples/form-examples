import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 3) {
    riskBand = 'high-risk';
    recommendedAction =
      'High PONV risk (61\u201379%) \u2014 administer 3\u20134 multimodal antiemetics from different classes (e.g. dexamethasone + 5-HT3 antagonist + NK1/droperidol) and consider propofol TIVA / opioid-sparing analgesia.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'moderate-risk';
    recommendedAction =
      'Moderate PONV risk (~39%) \u2014 administer 2 prophylactic antiemetics from distinct classes (e.g. dexamethasone at induction + ondansetron before emergence).';
  } else if (complete) {
    riskBand = 'low-risk';
    recommendedAction =
      'Low PONV risk (10\u201321%) \u2014 consider 0\u20131 prophylactic antiemetic or wait-and-see with rescue antiemetic prescribed (SAMBA 2020 guidelines).';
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

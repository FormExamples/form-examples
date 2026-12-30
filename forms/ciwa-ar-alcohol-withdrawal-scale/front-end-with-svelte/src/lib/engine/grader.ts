import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 20) {
    riskBand = 'severe-withdrawal';
    recommendedAction =
      'Severe alcohol withdrawal (>=20) \u2014 urgent IV/oral benzodiazepine loading per symptom-triggered protocol, parenteral thiamine (Pabrinex), continuous monitoring, and ICU/HDU review for delirium tremens or seizures.';
  } else if (ev.totalScore >= 10) {
    riskBand = 'moderate-withdrawal';
    recommendedAction =
      'Moderate alcohol withdrawal (10\u201319) \u2014 administer symptom-triggered benzodiazepine (e.g. chlordiazepoxide/diazepam/lorazepam), give parenteral/oral thiamine, and re-score in 1 hour.';
  } else if (complete) {
    riskBand = 'absent-or-mild';
    recommendedAction =
      'Absent or mild alcohol withdrawal (0\u20139) \u2014 supportive care, thiamine prophylaxis, and repeat CIWA-Ar monitoring every 4\u20136 hours.';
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

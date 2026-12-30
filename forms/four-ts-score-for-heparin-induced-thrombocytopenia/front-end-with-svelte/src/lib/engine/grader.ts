import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 6) {
    riskBand = 'high-probability';
    recommendedAction =
      'High probability of HIT (6\u20138) \u2014 stop ALL heparin immediately (including flushes/line locks), start non-heparin anticoagulant (e.g. argatroban/danaparoid/fondaparinux), send HIT PF4 immunoassay, and obtain urgent haematology consult.';
  } else if (ev.totalScore >= 4) {
    riskBand = 'intermediate-probability';
    recommendedAction =
      'Intermediate probability of HIT (4\u20135) \u2014 stop heparin, consider alternative non-heparin anticoagulation while awaiting PF4 antibody testing, and discuss with haematology.';
  } else if (complete) {
    riskBand = 'low-probability';
    recommendedAction =
      'Low probability of HIT (0\u20133; NPV >99%) \u2014 HIT testing generally not indicated; investigate alternative causes of thrombocytopenia.';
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

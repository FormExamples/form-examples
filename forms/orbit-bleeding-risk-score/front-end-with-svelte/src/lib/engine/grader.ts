import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 4) {
    riskBand = 'high-bleeding-risk';
    recommendedAction =
      'High bleeding risk (ORBIT >= 4, ~8.1%/yr major bleed) \u2014 address modifiable bleeding risks (uncontrolled BP, unnecessary antiplatelet/NSAIDs, anaemia, alcohol) and schedule close monitoring; do NOT automatically withhold anticoagulation when stroke risk is high.';
  } else if (ev.totalScore >= 3) {
    riskBand = 'medium-bleeding-risk';
    recommendedAction =
      'Medium bleeding risk (ORBIT 3, ~4.7%/yr major bleed) \u2014 optimize modifiable risk factors (BP, renal dosing, PPI gastroprotection if indicated).';
  } else if (complete) {
    riskBand = 'low-bleeding-risk';
    recommendedAction =
      'Low bleeding risk (ORBIT 0\u20132, ~2.4%/yr major bleed) \u2014 favourable bleeding profile for oral anticoagulation when indicated by CHA2DS2-VASc.';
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

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 8) {
    riskBand = 'favourable-for-induction';
    recommendedAction =
      'Favourable cervix (Bishop >= 8) — high likelihood of successful vaginal birth; offer induction with amniotomy and an intravenous oxytocin infusion (NICE NG207).';
  } else if (complete && ev.totalScore >= 7) {
    riskBand = 'intermediate';
    recommendedAction =
      'Bishop 7 (more than 6, below the 8 that generally indicates a ready cervix) — offer induction with amniotomy and an intravenous oxytocin infusion (NICE NG207).';
  } else if (complete) {
    riskBand = 'unfavourable-ripening-needed';
    recommendedAction =
      'Unfavourable cervix (Bishop <= 6) — cervical ripening first: dinoprostone or low-dose (25 microgram) oral misoprostol; consider a mechanical method (balloon catheter or osmotic dilator) if pharmacological methods are unsuitable, e.g. previous caesarean birth (NICE NG207).';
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

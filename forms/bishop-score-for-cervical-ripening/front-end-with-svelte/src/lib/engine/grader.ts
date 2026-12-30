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
      'Favourable cervix (Bishop >= 8) \u2014 high likelihood of successful vaginal birth with amniotomy and/or oxytocin induction (NICE NG207).';
  } else if (complete && ev.totalScore >= 6) {
    riskBand = 'intermediate';
    recommendedAction =
      'Intermediate cervix (Bishop 6\u20137) \u2014 discuss mechanical/prostaglandin ripening versus direct amniotomy depending on parity and local protocol.';
  } else if (complete) {
    riskBand = 'unfavourable-ripening-needed';
    recommendedAction =
      'Unfavourable cervix (Bishop <= 5) \u2014 cervical ripening (vaginal dinoprostone / mechanical balloon catheter) recommended before oxytocin/amniotomy.';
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

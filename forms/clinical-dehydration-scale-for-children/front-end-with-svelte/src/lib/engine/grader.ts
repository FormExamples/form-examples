import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 5) {
    riskBand = 'moderate-to-severe-dehydration';
    recommendedAction =
      'Moderate-to-severe dehydration (CDS 5\u20138; >= 6% fluid deficit) \u2014 urgent senior paediatric review, check capillary refill/glucose/electrolytes, and start IV isotonic fluid resuscitation or NG rehydration.';
  } else if (ev.totalScore >= 1) {
    riskBand = 'some-dehydration';
    recommendedAction =
      'Some dehydration (CDS 1\u20134; 3\u20136% fluid deficit) \u2014 initiate supervised oral rehydration therapy (ORT) in small frequent aliquots; consider ondansetron if persistent vomiting.';
  } else if (complete) {
    riskBand = 'no-dehydration';
    recommendedAction =
      'No clinical dehydration (CDS 0; < 3% deficit) \u2014 continue usual feeds/fluids with oral rehydration solution after loose stools and parent safety-netting.';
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

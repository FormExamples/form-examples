import type { AssessmentData, GradingResult } from './types.js';

import { evaluatePhenytoin } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePhenytoin(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.correctedMgL !== null) {
    if (ev.correctedMgL > 20) {
      riskBand = 'toxic-phenytoin';
      recommendedAction = `Supratherapeutic / TOXIC corrected phenytoin (${ev.correctedMgL} > 20 mg/L) — withhold doses, examine for cerebellar toxicity, and order free phenytoin level.`;
    } else if (ev.correctedMgL < 10) {
      riskBand = 'subtherapeutic-phenytoin';
      recommendedAction = `Subtherapeutic corrected phenytoin (${ev.correctedMgL} < 10 mg/L) — assess adherence and seizure control; titrate cautiously in small increments (nonlinear kinetics).`;
    } else if (complete) {
      riskBand = 'therapeutic-phenytoin';
      recommendedAction = `Therapeutic corrected phenytoin (${ev.correctedMgL} mg/L; target 10–20 mg/L) — maintain current dose if seizure-free without side effects.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.correctedMgL,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

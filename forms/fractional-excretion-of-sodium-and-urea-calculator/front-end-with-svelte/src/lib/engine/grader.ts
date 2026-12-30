import type { AssessmentData, GradingResult } from './types.js';

import { evaluateFena } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateFena(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.onDiuretics === 'yes' && ev.feurea !== null) {
    if (ev.feurea > 50) {
      riskBand = 'intrinsic-renal-atn';
      recommendedAction = `FEUrea ${ev.feurea}% (> 50% on diuretics) — favours intrinsic renal injury / ATN; stop nephrotoxins, inspect urine sediment, and consider nephrology consult.`;
    } else if (ev.feurea > 35) {
      riskBand = 'indeterminate-aki';
      recommendedAction = `FEUrea ${ev.feurea}% (36–50%) — indeterminate AKI; correlate with clinical volume exam, renal ultrasound, and urine microscopy.`;
    } else if (complete) {
      riskBand = 'pre-renal-azotaemia';
      recommendedAction = `FEUrea ${ev.feurea}% (<= 35% on diuretics) — favours pre-renal hypoperfusion; evaluate cautious volume restoration and review ACEi/ARB/NSAIDs.`;
    }
  } else if (ev.onDiuretics === 'no' && ev.fena !== null) {
    if (ev.fena > 2.0) {
      riskBand = 'intrinsic-renal-atn';
      recommendedAction = `FENa ${ev.fena}% (> 2.0%) — favours intrinsic renal injury / ATN; withhold nephrotoxins, review urine microscopy, and monitor electrolytes/output.`;
    } else if (ev.fena >= 1.0) {
      riskBand = 'indeterminate-aki';
      recommendedAction = `FENa ${ev.fena}% (1.0–2.0%) — indeterminate AKI; evaluate clinical volume status, obstruction (bladder scan/USS), and urine sediment.`;
    } else if (complete) {
      riskBand = 'pre-renal-azotaemia';
      recommendedAction = `FENa ${ev.fena}% (< 1.0%) — favours pre-renal hypoperfusion (also seen in contrast nephropathy, hepatorenal/cardiorenal syndromes, and early glomerulonephritis).`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.primaryPct,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

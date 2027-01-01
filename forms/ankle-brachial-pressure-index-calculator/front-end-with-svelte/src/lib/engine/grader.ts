import type { AssessmentData, GradingResult } from './types.js';

import { evaluateAbpi } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateAbpi(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.abpi !== null) {
    if (ev.abpiExact! < 0.5) {
      riskBand = 'severe-pad-cli';
      recommendedAction =
        'Severe PAD / critical limb ischaemia (ABPI < 0.50) — CONTRAINDICATION to compression; urgent Vascular Surgery referral and antiplatelet/statin secondary prevention.';
    } else if (ev.abpiExact! > 1.3) {
      riskBand = 'non-compressible-calcified';
      recommendedAction =
        'Non-compressible calcified arteries (ABPI > 1.30) — unreliable for excluding PAD; obtain Toe-Brachial Index (TBI) or vascular duplex.';
    } else if (ev.abpiExact! < 0.9) {
      riskBand = 'mild-moderate-pad';
      recommendedAction =
        'Mild-to-moderate PAD (ABPI 0.50–0.89) — initiate secondary cardiovascular risk reduction (statin, clopidogrel, smoking cessation, supervised exercise); avoid full compression if < 0.80.';
    } else if (complete) {
      riskBand = 'normal-abpi';
      recommendedAction =
        'Normal ABPI (0.90–1.30) — no resting haemodynamically significant PAD detected; safe for standard compression if venous ulcer present.';
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.abpi,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

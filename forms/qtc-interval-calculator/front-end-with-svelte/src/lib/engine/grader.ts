import type { AssessmentData, GradingResult } from './types.js';

import { evaluateQtc } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateQtc(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.qtcRaw !== null) {
    if (ev.qtcRaw >= 500) {
      riskBand = 'critical-tdp-risk';
      recommendedAction =
        'Critical QTc prolongation (>= 500 ms) — high torsades de pointes risk; telemetry, electrolyte repletion, and halt QT-prolonging agents.';
    } else if (ev.qtcRaw >= ev.upperLimit) {
      riskBand = 'prolonged-qtc';
      const limit = ev.sex
        ? `${ev.upperLimit} ms for ${ev.sex}`
        : '460 ms, above the limit for either sex';
      recommendedAction = `Prolonged QTc (>= ${limit}) — review QT-prolonging medications, check K+/Mg2+/Ca2+, and repeat ECG.`;
    } else if (ev.qtcRaw <= 360) {
      recommendedAction = `Short QTc (${ev.qtcFridericia} ms, <= 360 ms) — this is not a normal result; verify the QT measurement and assess for short QT syndrome.`;
    } else if (complete) {
      riskBand = 'normal-qtc';
      recommendedAction = `Normal QTc (< ${ev.upperLimit} ms for ${ev.sex}) — low baseline risk of drug-induced torsades de pointes.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.qtcFridericia,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

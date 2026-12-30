import type { AssessmentData, GradingResult } from './types.js';

import { evaluateGasExchange } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateGasExchange(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.pfRatio !== null) {
    if (ev.pfRatio <= 100) {
      riskBand = 'severe-hypoxaemia-ards';
      recommendedAction = `Severe hypoxaemia (P/F ${ev.pfRatio} <= 100 mmHg; Severe ARDS range) — emergency ICU airway/lung-protective ventilation and prone-positioning protocol.`;
    } else if (ev.pfRatio <= 200) {
      riskBand = 'moderate-hypoxaemia-ards';
      recommendedAction = `Moderate hypoxaemia (P/F ${ev.pfRatio} mmHg; Moderate ARDS range 101–200) — high-flow oxygen/NIV or ICU escalation and urgent chest imaging.`;
    } else if (ev.pfRatio <= 300) {
      riskBand = 'mild-hypoxaemia-ards';
      recommendedAction = `Mild hypoxaemia (P/F ${ev.pfRatio} mmHg; Mild ARDS range 201–300) — titrate O2, evaluate A-a gradient for V/Q mismatch/PE/pneumonia, and monitor closely.`;
    } else if (complete) {
      riskBand = 'normal-oxygenation';
      recommendedAction = `Normal PaO2/FiO2 oxygenation (P/F ${ev.pfRatio} > 300 mmHg); review A-a gradient against age-expected normal (${ev.expectedAa} mmHg).`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.pfRatio,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

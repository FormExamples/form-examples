import type { AssessmentData, GradingResult } from './types.js';

import { evaluateGasExchange } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateGasExchange(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  const abnormal: string[] = [];
  if (ev.pao2 !== null && ev.pao2 < 80) abnormal.push(`PaO2 ${ev.pao2} mmHg is below 80`);
  if (ev.paco2 !== null && ev.paco2 > 45) abnormal.push(`PaCO2 ${ev.paco2} mmHg is above 45`);
  if (ev.paco2 !== null && ev.paco2 < 35) abnormal.push(`PaCO2 ${ev.paco2} mmHg is below 35`);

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
    } else if (complete && abnormal.length > 0) {
      // A P/F ratio above 300 does not make an abnormal blood gas normal.
      recommendedAction = `P/F ${ev.pfRatio} is above 300 mmHg, but the blood gas is not normal (${abnormal.join('; ')}). Not classified as normal oxygenation — clinical review.`;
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

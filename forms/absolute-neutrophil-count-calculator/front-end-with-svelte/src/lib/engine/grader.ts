import type { AssessmentData, GradingResult } from './types.js';

import { evaluateAnc } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateAnc(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.anc !== null) {
    if (ev.ancExact! <= 0.5) {
      riskBand = 'severe-neutropenia';
      recommendedAction = `Severe neutropenia (ANC ${ev.anc} <= 0.5 ×10^9/L) — if febrile or unwell, give IV antipseudomonal antibiotics within 1 hour (NICE CG151); hold myelosuppressive SACT and consider G-CSF.`;
    } else if (ev.ancExact! < 1.0) {
      riskBand = 'moderate-neutropenia';
      recommendedAction = `Moderate neutropenia (ANC ${ev.anc}; above 0.5 and below 1.0 ×10^9/L) — elevated infection risk; counsel on fever precautions and review chemotherapy/clozapine/carbimazole hold rules.`;
    } else if (ev.ancExact! < 1.5) {
      riskBand = 'mild-neutropenia';
      recommendedAction = `Mild neutropenia (ANC ${ev.anc}; 1.0–1.49 ×10^9/L) — repeat FBC and check drug/benign-ethnic/viral causes.`;
    } else if (complete) {
      riskBand = 'normal-anc';
      recommendedAction = `Normal Absolute Neutrophil Count (ANC ${ev.anc} >= 1.5 ×10^9/L) — no neutropenia present.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.anc,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

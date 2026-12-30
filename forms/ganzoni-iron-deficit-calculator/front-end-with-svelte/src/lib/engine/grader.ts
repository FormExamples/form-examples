import type { AssessmentData, GradingResult } from './types.js';

import { evaluateGanzoni } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateGanzoni(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.totalIronMg !== null) {
    if (ev.totalIronMg > 1000) {
      riskBand = 'multi-dose-iv-iron';
      recommendedAction = `Total iron requirement ${ev.totalIronMg} mg (> 1,000 mg) — schedule split IV iron infusions per product SmPC and investigate underlying blood loss.`;
    } else if (ev.totalIronMg > 500) {
      riskBand = 'single-infusion-iv-iron';
      recommendedAction = `Total iron requirement ${ev.totalIronMg} mg (501–1,000 mg) — eligible for single-infusion IV iron (verify weight-based max <= 20 mg/kg) or oral iron if tolerated.`;
    } else if (complete) {
      riskBand = 'stores-repletion-only';
      recommendedAction = `Iron stores replenishment only (${ev.totalIronMg} mg; Hb already at/above target) — consider oral iron or low-dose repletion if ferritin remains depleted.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.totalIronMg,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

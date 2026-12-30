import type { AssessmentData, GradingResult } from './types.js';

import { evaluatePretermAge } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePretermAge(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.correctedWeeks !== null && ev.gaAtBirth !== null && complete) {
    if (ev.gaAtBirth < 32) {
      riskBand = 'very-or-extremely-preterm-adjust-to-2y';
      recommendedAction = `Born < 32 weeks (corrected age ${ev.correctedWeeks}w) — adjust growth charts and developmental milestones until 24 months corrected age (RCPCH / AAP); keep vaccinations on chronological schedule.`;
    } else if (ev.gaAtBirth < 37) {
      riskBand = 'moderate-late-preterm-adjust-to-1y';
      recommendedAction = `Born 32–36 weeks (corrected age ${ev.correctedWeeks}w) — adjust growth charts and milestones until 12 months corrected age; keep vaccinations on chronological schedule.`;
    } else {
      riskBand = 'term-no-adjustment-needed';
      recommendedAction = `Born at term (>= 37 weeks) — no gestational age correction required; use chronological age (${ev.chronoWeeks}w).`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.correctedWeeks,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

import type { AssessmentData, GradingResult } from './types.js';

import { evaluatePretermAge } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePretermAge(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.correctedWeeks !== null && ev.gaAtBirth !== null && ev.chronoWeeks !== null && complete) {
    const limitWeeks = ev.gaAtBirth < 32 ? 104 : 52;
    if (ev.gaAtBirth < 37 && ev.correctedWeeks < 0) {
      riskBand =
        ev.gaAtBirth < 32
          ? 'very-or-extremely-preterm-adjust-to-2y'
          : 'moderate-late-preterm-adjust-to-1y';
      recommendedAction = `Not yet at term: postmenstrual age ${ev.gaAtBirth + ev.chronoWeeks} weeks, ${-ev.correctedWeeks} weeks before the due date. Use preterm growth charts; keep vaccinations on chronological schedule.`;
    } else if (ev.gaAtBirth < 37 && ev.correctedWeeks >= limitWeeks) {
      riskBand =
        ev.gaAtBirth < 32
          ? 'very-or-extremely-preterm-adjust-to-2y'
          : 'moderate-late-preterm-adjust-to-1y';
      recommendedAction = `Past the correction period (${limitWeeks === 104 ? 24 : 12} months corrected age): use chronological age (${ev.chronoWeeks}w).`;
    } else if (ev.gaAtBirth < 32) {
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

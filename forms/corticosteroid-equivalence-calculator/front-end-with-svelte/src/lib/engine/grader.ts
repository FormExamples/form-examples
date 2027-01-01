import type { AssessmentData, GradingResult } from './types.js';

import { evaluateSteroid } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateSteroid(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.predEquivMg !== null && ev.durationWeeks !== null && complete) {
    const highDose = ev.predEquivExact !== null && ev.predEquivExact >= 40;
    if (highDose || (ev.predEquivMg >= 5 && ev.durationWeeks >= 4)) {
      riskBand = 'supraphysiologic-adrenal-risk';
      recommendedAction = `High-dose or prolonged systemic steroid (${ev.predEquivMg} mg/day pred eq for ${ev.durationWeeks} weeks) — issue Steroid Emergency Card, require structured taper, monitor glucose/BP, and review GI/bone prophylaxis.`;
    } else if (ev.predEquivMg >= 10) {
      riskBand = 'short-course-moderate-steroid';
      recommendedAction = `Short-course anti-inflammatory steroid (${ev.predEquivMg} mg/day pred eq for ${ev.durationWeeks} weeks) — typically safe to stop after < 3 weeks if no prior recent courses; monitor blood glucose.`;
    } else {
      riskBand = 'physiologic-or-low-dose';
      recommendedAction = `Physiologic / low-dose glucocorticoid (${ev.predEquivMg} mg/day pred eq) — if prescribed for primary/secondary adrenal insufficiency, maintain Sick Day Rules and Steroid Emergency Card.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.predEquivMg,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

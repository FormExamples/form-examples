import type { AssessmentData, GradingResult } from './types.js';
import { evaluateAda } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateAda(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.undueHardshipClaimed === 'yes') {
    riskBand = 'legal-alternative-review';
    score = ev.readiness;
    recommendedAction =
      'Undue hardship claimed — do not deny unilaterally; engage ADA Coordinator/legal counsel and explore alternative effective accommodations.';
  } else if (ev.interactiveDialogueHeld === 'no') {
    riskBand = 'interactive-process-pending';
    score = ev.readiness;
    recommendedAction =
      'Initiate good-faith interactive dialogue with employee promptly under 29 CFR 1630.2(o)(3).';
  } else if (complete && ev.affectsEssentialFunctions === 'no') {
    riskBand = 'interactive-process-pending';
    score = ev.readiness;
    recommendedAction =
      'No effect on essential job functions or equal benefits of employment is reported — do not implement or refuse on this result. Confirm through the interactive process whether the limitation affects the application process, essential functions or equal benefits (29 CFR 1630.2(o)(1)).';
  } else if (complete) {
    riskBand = 'ready-to-implement';
    score = ev.readiness;
    recommendedAction =
      'Interactive process complete with no undue hardship — implement agreed reasonable accommodation and schedule effectiveness review.';
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}

import type { AssessmentData, GradingResult } from './types.js';
import { evaluateTransfusion } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateTransfusion(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  if (ev.reactionSeverity === 'severe-or-anaphylaxis') {
    riskBand = 'stop-emergency-reaction';
    score = 5 + ev.checksFailed;
    recommendedAction =
      'STOP transfusion immediately! Maintain IV access with saline, summon emergency medical team, and follow acute transfusion reaction protocol.';
  } else if (ev.checksFailed > 0) {
    riskBand = 'do-not-transfuse';
    score = ev.checksFailed * 3;
    recommendedAction =
      'DO NOT TRANSFUSE — mandatory bedside identity, compatibility, or baseline-observation safety check failed. Escalate to blood bank.';
  } else if (ev.reactionSeverity === 'mild-febrile-allergic') {
    riskBand = 'pause-clinical-review';
    score = 2;
    recommendedAction =
      'Temporarily pause transfusion, re-check patient/unit ID and vitals, obtain medical review for symptomatic therapy, and monitor closely.';
  } else if (ev.monitoringGaps > 0) {
    riskBand = 'pause-clinical-review';
    score = 2;
    recommendedAction =
      'Obtain clinical review: a required transfusion observation was missed or the 4-hour window was exceeded. Record observations now, stop a unit that is over time, and inform the transfusion laboratory.';
  } else if (complete) {
    riskBand = 'safe-completed';
    score = 0;
    recommendedAction =
      'All bedside verification checks passed and transfusion tolerated without reaction; document post-transfusion observations and traceability.';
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

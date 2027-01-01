import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  // Group 2 drivers must not drive after any severe episode, whatever the total.
  const dvla = data?.dvla;
  const barred =
    dvla?.impairedHypoAwareness === 'yes' ||
    dvla?.severeHypoPast12Months === 'two-or-more-awake' ||
    (dvla?.licenceGroup === 'group-2' && dvla?.severeHypoPast12Months === 'one-episode');
  if (barred || ev.totalScore >= 4) {
    riskBand = 'must-not-drive-notify-dvla';
    recommendedAction =
      'MUST NOT DRIVE — a DVLA disqualification criterion is met (impaired hypoglycaemia awareness, recurrent severe hypoglycaemia, any severe hypoglycaemia for Group 2, or several unmet criteria together). Notify DVLA (DIAB1) and arrange urgent diabetes review.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'notify-dvla-medical-review';
    recommendedAction =
      'Notify DVLA (DIAB1) where its diabetes guidance requires it and arrange diabetes or visual review. Do not drive while a required licensing criterion, such as glucose testing, is not met.';
  } else if (complete) {
    riskBand = 'meets-dvla-standards';
    recommendedAction =
      'Reported diabetes control and monitoring align with DVLA medical standards. Notify DVLA if insulin-treated; Group 2 drivers on any diabetes medication (including metformin) must also notify, those on diet alone need not.';
  }
  const score = !complete && riskBand === '' ? null : ev.totalScore;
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

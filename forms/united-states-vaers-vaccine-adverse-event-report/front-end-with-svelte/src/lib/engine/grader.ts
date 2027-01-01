import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 4) {
    riskBand = 'mandatory-urgent-vaers-report';
    recommendedAction =
      'SERIOUS ADVERSE EVENT — submit a VAERS report immediately, preserve vaccine lot records, and notify the local health department. Providers must by law report events in the VAERS Table of Reportable Events and package-insert contraindications (42 U.S.C. 300aa-25(b)); report other serious events too.';
  } else if (data?.vaers?.reportableTableEvent === 'yes') {
    riskBand = 'standard-vaers-report';
    recommendedAction =
      'REPORTABLE EVENT — providers must by law report this to VAERS (42 U.S.C. 300aa-25(b)). Submit a VAERS report, record the vaccine lot, and counsel the patient before further doses.';
  } else if (ev.totalScore >= 2) {
    riskBand = 'standard-vaers-report';
    recommendedAction =
      'Medically attended adverse event following immunization — submit a VAERS report (encouraged) and counsel the patient on future vaccination precautions.';
  } else if (complete) {
    riskBand = 'non-serious-local-reaction';
    recommendedAction =
      'Not reported as serious, medically attended, or a legally reportable event — a VAERS report is optional; provide symptomatic care advice.';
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

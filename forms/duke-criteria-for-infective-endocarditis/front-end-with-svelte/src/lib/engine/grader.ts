import type { AssessmentData, GradingResult } from './types.js';

import { evaluateDuke } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateDuke(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  let score: number | null = null;

  const isDefinite =
    ev.pathologic === 'yes' ||
    ev.majorCount >= 2 ||
    (ev.majorCount === 1 && ev.minorCount >= 3) ||
    ev.minorCount >= 5;
  const isPossible = (ev.majorCount === 1 && ev.minorCount >= 1) || ev.minorCount >= 3;

  if (isDefinite) {
    riskBand = 'definite-endocarditis';
    score = ev.totalCount;
    recommendedAction =
      'Definite Infective Endocarditis (2023 Duke-ISCVID) — activate Endocarditis MDT, initiate targeted IV antimicrobial therapy, and assess early surgical indications.';
  } else if (isPossible) {
    riskBand = 'possible-endocarditis';
    score = ev.totalCount;
    recommendedAction =
      'Possible Infective Endocarditis — repeat blood cultures, perform TOE / advanced imaging (FDG-PET/CT or cardiac CT), and consult Infectious Diseases.';
  } else if (complete) {
    riskBand = 'not-meeting-criteria';
    score = ev.totalCount;
    recommendedAction =
      'Does not meet Definite or Possible Duke-ISCVID IE criteria — pursue alternative diagnosis and repeat evaluation if clinical suspicion persists.';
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

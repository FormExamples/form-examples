import type {
  AssessmentData,
  FiredRule,
  GradingResult,
  ManagementAction,
  ResultClass
} from './types';
import {
  DEFAULT_THRESHOLD,
  INADEQUATE_SAMPLE,
  classificationRules,
  type BranchKey
} from './bowel-fit-rules';
import { detectFlaggedIssues } from './flagged-issues';

/** True when a numeric value is present (not null/undefined/NaN). */
export function hasNumber(n: number | null | undefined): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

export function missingFitInputs(data: AssessmentData): string[] {
  const { kitReturned, sampleAdequacy } = data.kit;
  const hb = data.result.faecalHaemoglobinUgG;
  const missing = [];
  if (kitReturned !== 'yes' && kitReturned !== 'no') missing.push('kit return');
  if (kitReturned !== 'no' && !INADEQUATE_SAMPLE.includes(sampleAdequacy)) {
    if (sampleAdequacy !== 'adequate') missing.push('sample adequacy');
    if (!hasNumber(hb) || hb < 0) missing.push('faecal haemoglobin');
  }
  if (!['yes', 'no'].includes(data.symptoms.redFlagSymptoms)) missing.push('red-flag symptoms');
  return missing;
}

/**
 * Pure function: compute the FIT classification for the supplied assessment
 * data.
 *
 * See spec §4 for the order of rules and missing inputs.
 */
export function gradeFit(data: AssessmentData): GradingResult {
  const kitReturned = data.kit.kitReturned;
  const sampleAdequacy = data.kit.sampleAdequacy;
  const faecalHb = data.result.faecalHaemoglobinUgG;
  const threshold = hasNumber(data.result.thresholdApplied)
    ? data.result.thresholdApplied
    : DEFAULT_THRESHOLD;
  const redFlagSymptoms = data.symptoms.redFlagSymptoms;

  const firedRules: FiredRule[] = [];

  let resultClass: ResultClass;
  let managementAction: ManagementAction;
  const status = missingFitInputs(data).length ? 'incomplete' : 'complete';

  const push = (key: BranchKey) => {
    firedRules.push(classificationRules[key]);
  };

  // ─── Priority-ordered classification (first match wins) ─────────
  if (kitReturned === 'no') {
    resultClass = '';
    managementAction = 'repeat-kit';
    push('non-return');
  } else if (INADEQUATE_SAMPLE.indexOf(sampleAdequacy) !== -1) {
    resultClass = 'spoilt';
    managementAction = 'repeat-kit';
    push('spoilt');
  } else if (hasNumber(faecalHb) && faecalHb >= 0 && faecalHb >= threshold) {
    resultClass = 'positive';
    managementAction = 'refer-colonoscopy';
    push('positive');
  } else if (status === 'complete') {
    resultClass = 'negative';
    managementAction = redFlagSymptoms === 'no' ? 'routine-recall' : '';
    push('negative');
  } else {
    resultClass = '';
    managementAction =
      kitReturned === 'yes' &&
      sampleAdequacy === 'adequate' &&
      (!hasNumber(faecalHb) || faecalHb < 0)
        ? 'repeat-kit'
        : '';
  }
  if (status === 'incomplete') push('incomplete');

  const symptomaticPathway = redFlagSymptoms === 'yes';
  if (symptomaticPathway) push('symptomatic');

  return {
    resultClass,
    managementAction,
    symptomaticPathway,
    status,
    firedRules,
    flaggedIssues: detectFlaggedIssues(data, { resultClass, symptomaticPathway, status }),
    timestamp: new Date().toISOString()
  };
}

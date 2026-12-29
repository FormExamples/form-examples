import type {
  BloodCrossMatchResult,
  ResultClassification,
  AbnormalitySeverity,
  FiredRule
} from './types';
import { isAboDiscrepancy, isTwoSampleRuleUnmet, insufficientUnits } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis B — abnormality severity & structured-reporting category.
 *
 * Severity ladder (none → minor → moderate → major), grounded in BSH
 * pre-transfusion compatibility guidance and SHOT identity-safety priorities:
 * - major: failed identity checks, incompatible crossmatch or reported critical status.
 * - moderate: positive antibody screen or insufficient compatible units.
 * - minor: a minor administrative shortfall (e.g. a special requirement noted
 *   without a confirmed crossmatch).
 * - none: a compatible result with no abnormal finding.
 *
 * The `reportingCategory` is a short structured label suitable for downstream
 * compatibility-status / antibody-significance reporting workflows.
 */
export function gradeSeverity(
  r: BloodCrossMatchResult,
  classification: ResultClassification
): {
  abnormalitySeverity: AbnormalitySeverity;
  reportingCategory: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  if (isAboDiscrepancy(r) || isTwoSampleRuleUnmet(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-01',
      axis: 'severity',
      category: 'identity-safety',
      description:
        'An ABO discrepancy or unmet two-sample rule is present; abnormality severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'identity-safety-event', firedRules };
  }

  if (r.crossmatchResult === 'incompatible') {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-02',
      axis: 'severity',
      category: 'incompatible-crossmatch',
      description: 'Crossmatch is incompatible; abnormality severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'incompatible', firedRules };
  }

  if (r.overallResultStatus === 'critical') {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-03',
      axis: 'severity',
      category: 'reported-critical',
      description: 'The reporter marked the result critical. Severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'reported-critical', firedRules };
  }

  if (r.antibodyScreenResult === 'positive') {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-01',
      axis: 'severity',
      category: 'positive-antibody-screen',
      description:
        'Positive antibody screen. Check antibody identification and clinical significance. Severity graded moderate.'
    });
    return {
      abnormalitySeverity: 'moderate',
      reportingCategory: 'positive-antibody-screen',
      firedRules
    };
  }

  if (insufficientUnits(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-02',
      axis: 'severity',
      category: 'insufficient-units',
      description:
        'Fewer compatible units are available than were crossmatched; severity graded moderate.'
    });
    return { abnormalitySeverity: 'moderate', reportingCategory: 'insufficient-units', firedRules };
  }

  if (r.specialRequirements?.trim() && r.crossmatchResult !== 'compatible') {
    firedRules.push({
      ruleId: 'R-SEV-MINOR-01',
      axis: 'severity',
      category: 'special-requirement',
      description:
        'A special component requirement is noted without a confirmed compatible crossmatch; severity graded minor.'
    });
    return { abnormalitySeverity: 'minor', reportingCategory: 'special-requirement', firedRules };
  }

  if (r.overallResultStatus === 'abnormal') {
    firedRules.push({
      ruleId: 'R-SEV-REPORTED-01',
      axis: 'severity',
      category: 'reported-abnormal',
      description: 'The reporter marked the result abnormal. Severity is not established.'
    });
    return { abnormalitySeverity: '', reportingCategory: 'reported-abnormal', firedRules };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-SEV-NONE-02',
      axis: 'severity',
      category: 'inconclusive',
      description: 'Inconclusive work-up; abnormality severity not established.'
    });
    return { abnormalitySeverity: '', reportingCategory: 'indeterminate', firedRules };
  }

  // No finding grades the severity, but the report is incomplete: "none" is not yet known.
  if (missingForConclusion(r).length > 0) {
    firedRules.push({
      ruleId: 'R-SEV-INCOMPLETE-01',
      axis: 'severity',
      category: 'incomplete-report',
      description:
        'No finding that grades severity is recorded, but the report is incomplete; severity withheld.'
    });
    return {
      abnormalitySeverity: '',
      reportingCategory: '',
      firedRules
    };
  }

  firedRules.push({
    ruleId: 'R-SEV-NONE-01',
    axis: 'severity',
    category: r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible',
    description: 'No abnormal finding; abnormality severity graded none.'
  });
  return {
    abnormalitySeverity: 'none',
    reportingCategory:
      r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible',
    firedRules
  };
}

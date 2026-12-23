import type { MriScanResult, ResultClassification, AbnormalitySeverity, FiredRule } from './types';
import { hasCriticalFinding, hasOnlyIncidentalFinding } from './utils';
import { missingForConclusion } from './completeness-rules';

/**
 * Axis B — abnormality severity & structured-reporting category.
 *
 * Severity ladder (none → minor → moderate → major), grounded in RCR
 * actionable-reporting principles and structured MRI reporting systems such as
 * ACR PI-RADS (prostate) and BI-RADS (breast):
 * - major: a critical finding, or a large lesion (>= 30 mm).
 * - moderate: an actionable abnormal finding (mass, disc herniation,
 *   demyelination, infection) or a measurable lesion (10–29 mm).
 * - minor: incidental-only findings.
 * - none: a normal study.
 *
 * The `reportingCategory` carries forward the structured-reporting label the
 * reporter recorded (e.g. a PI-RADS prostate or BI-RADS breast category) when
 * present, otherwise a short label suitable for downstream workflows.
 */
export function gradeSeverity(
  r: MriScanResult,
  classification: ResultClassification
): {
  abnormalitySeverity: AbnormalitySeverity;
  reportingCategory: string;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const size = r.largestLesionSizeMm;
  const recorded = r.reportingCategory.trim();

  if (hasCriticalFinding(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-01',
      axis: 'severity',
      category: 'critical-finding',
      description: 'Critical finding present; abnormality severity graded major.'
    });
    return {
      abnormalitySeverity: 'major',
      reportingCategory: recorded || 'critical-actionable',
      firedRules
    };
  }

  if (size !== null && size >= 30) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-02',
      axis: 'severity',
      category: 'large-lesion',
      description: 'Largest lesion is 30 mm or larger; abnormality severity graded major.'
    });
    return {
      abnormalitySeverity: 'major',
      reportingCategory: recorded || 'large-lesion',
      firedRules
    };
  }

  const actionable =
    r.massOrLesion || r.discHerniation || r.demyelination || r.infectionInflammation;

  if (actionable) {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-01',
      axis: 'severity',
      category: 'actionable-finding',
      description:
        'An actionable abnormal finding (mass, disc herniation, demyelination, or infection) is present; severity graded moderate.'
    });
    const category =
      recorded || (size !== null && size >= 10 ? 'measurable-lesion' : 'actionable-finding');
    return { abnormalitySeverity: 'moderate', reportingCategory: category, firedRules };
  }

  if (hasOnlyIncidentalFinding(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MINOR-01',
      axis: 'severity',
      category: 'incidental-finding',
      description: 'Incidental finding(s) only; abnormality severity graded minor.'
    });
    return {
      abnormalitySeverity: 'minor',
      reportingCategory: recorded || 'incidental',
      firedRules
    };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-SEV-NONE-02',
      axis: 'severity',
      category: 'inconclusive',
      description: 'Inconclusive study; abnormality severity not established.'
    });
    return {
      abnormalitySeverity: 'none',
      reportingCategory: recorded || 'indeterminate',
      firedRules
    };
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
      reportingCategory: r.reportingCategory.trim(),
      firedRules
    };
  }

  firedRules.push({
    ruleId: 'R-SEV-NONE-01',
    axis: 'severity',
    category: 'no-abnormal-finding',
    description: 'No abnormal finding; abnormality severity graded none.'
  });
  return { abnormalitySeverity: 'none', reportingCategory: recorded || 'normal', firedRules };
}

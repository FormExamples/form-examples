import type { BloodTestResult } from './types';

/** Numeric zero is recorded. Missing or invalid imports do not select a band. */
export function isMeasurement(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function hasSpecimenWarning(r: BloodTestResult): boolean {
  return ['insufficient', 'haemolysed', 'lipaemic', 'clotted'].includes(r.specimenCondition);
}

/**
 * A critical (panic) value auto-escalates Axis A to critical and Axis D to
 * critical-alert. Driven by the reporter-supplied summary flag (and an overall
 * status of critical). Mirrors the back-end invariant.
 */
export function hasCriticalValue(r: BloodTestResult): boolean {
  return r.criticalValuePresent || r.overallResultStatus === 'critical';
}

/**
 * Structured-reporting category derived from analyte values: an eGFR CKD stage
 * or a glycaemic (HbA1c) band, grounded in NICE CKD staging and the WHO/IFCC
 * HbA1c diagnostic thresholds. Returns '' when no structured band applies.
 */
export function structuredReportingCategory(r: BloodTestResult): string {
  // Prefer a deviating band when the two measurements compete for the display field.
  if (
    isMeasurement(r.egfr) &&
    (r.egfr < 90 || !isMeasurement(r.hba1cMmolMol) || r.hba1cMmolMol < 42)
  ) {
    if (r.egfr >= 90) return 'eGFR CKD G1 (>=90)';
    if (r.egfr >= 60) return 'eGFR CKD G2 (60-89)';
    if (r.egfr >= 45) return 'eGFR CKD G3a (45-59)';
    if (r.egfr >= 30) return 'eGFR CKD G3b (30-44)';
    if (r.egfr >= 15) return 'eGFR CKD G4 (15-29)';
    return 'eGFR CKD G5 (<15)';
  }
  if (isMeasurement(r.hba1cMmolMol)) {
    if (r.hba1cMmolMol >= 48) return 'HbA1c diabetes range (>=48)';
    if (r.hba1cMmolMol >= 42) return 'HbA1c prediabetes (42-47)';
    return 'HbA1c normal (<42)';
  }
  return '';
}

/** Whether any analyte result is flagged abnormal (but not critical). */
export function hasAbnormalResult(r: BloodTestResult): boolean {
  return r.abnormalResultsPresent || r.overallResultStatus === 'abnormal';
}

/**
 * Whether the report has any classification-worthy abnormality: an abnormal
 * result, or a deviating structured band (eGFR CKD stage or HbA1c band).
 *
 * Deliberately separate from `hasAbnormalResult`: `gradeSeverity` checks
 * `hasAbnormalResult` first (for its 'moderate' tier) and only reaches its
 * own dedicated structured-band check afterwards (for 'minor') — folding the
 * structured-band condition into `hasAbnormalResult` itself would make that
 * 'minor' branch unreachable dead code. `classifyResult` uses this wider
 * predicate instead, so Axis A agrees whenever Axis B grades minor or above.
 */
export function hasAnyClassifiableAbnormality(r: BloodTestResult): boolean {
  return hasAbnormalResult(r) || hasDeviatingBand(r);
}

/** Evaluate both measurements independently of the chosen reporting label. */
export function hasDeviatingBand(r: BloodTestResult): boolean {
  return (
    (isMeasurement(r.egfr) && r.egfr < 90) ||
    (isMeasurement(r.hba1cMmolMol) && r.hba1cMmolMol >= 42)
  );
}

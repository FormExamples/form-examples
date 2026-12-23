import type { AssessmentData, RiskCategory, Score2DiabetesEstimate } from './types.js';

/** Returns a human-readable label for a risk category. */
export function riskCategoryLabel(category: RiskCategory | string, provisional = false): string {
  if (provisional) return `At least ${riskCategoryLabel(category)} (provisional)`;
  switch (category) {
    case 'veryHigh':
      return 'Very High Risk';
    case 'high':
      return 'High Risk';
    case 'moderate':
      return 'Moderate Risk';
    case 'low':
      return 'Low Risk';
    default:
      return 'Incomplete';
  }
}

/** The category of a result as the reports show it. */
export function riskCategoryText(risk: Score2DiabetesEstimate): string {
  if (risk.notApplicable.length > 0) return 'Not calculated';
  return riskCategoryLabel(risk.riskCategory, risk.provisional);
}

/** What the category rests on: the percentage, or why there is none. */
export function riskBasisText(risk: Score2DiabetesEstimate): string {
  if (risk.tenYearRiskPercent !== null) {
    return `10-year cardiovascular disease risk: ${risk.tenYearRiskPercent.toFixed(1)}%`;
  }
  if (risk.veryHighReasons.length > 0) {
    return `Very high without a score: ${risk.veryHighReasons.join(', ')}`;
  }
  return '10-year cardiovascular disease risk: not calculated';
}

/** Calculate BMI from height (cm) and weight (kg). */
export function calculateBmi(heightCm: number | null, weightKg: number | null): number | null {
  if (heightCm == null || weightKg == null || heightCm <= 0) return null;
  const hM = heightCm / 100;
  return Math.round((weightKg / (hM * hM)) * 10) / 10;
}

/** Calculate age from date of birth (YYYY-MM-DD format). */
export function calculateAge(dob: string): number | null {
  const parts = dob.split('-');
  if (parts.length !== 3) return null;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (isNaN(year) || isNaN(month) || isNaN(day)) return null;

  const now = new Date();
  let age = now.getFullYear() - year;
  const nowMonth = now.getMonth() + 1;
  const nowDay = now.getDate();
  if (nowMonth < month || (nowMonth === month && nowDay < day)) {
    age--;
  }
  return age;
}

/** Check if patient has established cardiovascular disease. */
export function hasEstablishedCvd(data: AssessmentData): boolean {
  const cv = data.cardiovascularHistory;
  return (
    cv.previousMi === 'yes' ||
    cv.previousStroke === 'yes' ||
    cv.previousTia === 'yes' ||
    cv.peripheralArterialDisease === 'yes' ||
    cv.heartFailure === 'yes'
  );
}

/** True while any of the questions behind `hasEstablishedCvd` is unanswered. */
export function cardiovascularHistoryUnanswered(data: AssessmentData): boolean {
  const cv = data.cardiovascularHistory;
  return [
    cv.previousMi,
    cv.previousStroke,
    cv.previousTia,
    cv.peripheralArterialDisease,
    cv.heartFailure
  ].includes('');
}

/** Convert HbA1c percent to mmol/mol if needed. */
export function hba1cMmolMol(data: AssessmentData): number | null {
  const val = data.diabetesHistory.hba1cValue;
  if (val == null) return null;
  if (data.diabetesHistory.hba1cUnit === 'percent') {
    // IFCC formula: mmol/mol = (% - 2.15) * 10.929
    return Math.round((val - 2.15) * 10.929 * 10) / 10;
  }
  return val;
}

/** Determine CKD stage from eGFR. */
export function ckdStageFromEgfr(egfr: number | null): string {
  if (egfr == null) return '';
  if (egfr >= 90) return 'G1';
  if (egfr >= 60) return 'G2';
  if (egfr >= 45) return 'G3a';
  if (egfr >= 30) return 'G3b';
  if (egfr >= 15) return 'G4';
  return 'G5';
}

/** Lily token text colour class for a risk category. */
export function riskCategoryColor(category: RiskCategory | string): string {
  switch (category) {
    case 'veryHigh':
      return 'text-error';
    case 'high':
      return 'text-warning';
    case 'moderate':
      return 'text-info';
    case 'low':
      return 'text-success';
    default:
      return 'text-base-content/60';
  }
}

/** Lily token background/border triple for a risk-category banner or badge. */
export function riskCategoryBgColor(category: RiskCategory | string): string {
  switch (category) {
    case 'veryHigh':
      return 'bg-error text-error-content border-error';
    case 'high':
      return 'bg-warning text-warning-content border-warning';
    case 'moderate':
      return 'bg-info text-info-content border-info';
    case 'low':
      return 'bg-success text-success-content border-success';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

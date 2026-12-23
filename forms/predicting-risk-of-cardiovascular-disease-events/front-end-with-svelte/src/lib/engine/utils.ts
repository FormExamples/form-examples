import type { PreventEstimate } from './types';

/** Returns a human-readable label for a risk category. */
export function riskCategoryLabel(level: string, provisional = false): string {
  if (provisional) return `At least ${riskCategoryLabel(level)} (provisional)`;
  switch (level) {
    case 'low':
      return 'Low Risk';
    case 'borderline':
      return 'Borderline Risk';
    case 'intermediate':
      return 'Intermediate Risk';
    case 'high':
      return 'High Risk';
    default:
      return 'Incomplete';
  }
}

/** The category of an estimate as the reports show it. */
export function riskCategoryText(risk: PreventEstimate): string {
  if (risk.notApplicable.length > 0) return 'Not calculated';
  return riskCategoryLabel(risk.riskCategory, risk.provisional);
}

/** A percentage as the reports show it. */
export function percentText(percent: number | null): string {
  return percent === null ? 'Not calculated' : `${percent.toFixed(1)}%`;
}

/** Returns Lily token utility classes for risk category colouring. */
export function riskCategoryColor(level: string): string {
  switch (level) {
    case 'low':
      return 'bg-success text-success-content border-success';
    case 'borderline':
      return 'bg-warning text-warning-content border-warning';
    case 'intermediate':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Calculate BMI from height (cm) and weight (kg). */
export function calculateBmi(heightCm: number | null, weightKg: number | null): number | null {
  if (heightCm === null || weightKg === null || heightCm <= 0) return null;
  const heightM = heightCm / 100.0;
  return Math.round((weightKg / (heightM * heightM)) * 10.0) / 10.0;
}

/** Determine if the patient is a current smoker based on smoking status string. */
export function isSmoker(status: string): boolean {
  const lower = status.toLowerCase();
  return lower === 'current' || lower === 'yes' || lower === 'currentsmoker';
}

/**
 * Convert HbA1c from mmol/mol to percent if needed.
 * If unit is "mmolMol", converts using IFCC formula: % = (mmol/mol / 10.929) + 2.15
 * Otherwise returns value as-is (assumed to be in %).
 */
export function hba1cToPercent(value: number | null, unit: string): number | null {
  if (value === null) return null;
  if (unit === 'mmolMol' || unit === 'mmol/mol') {
    return value / 10.929 + 2.15;
  }
  return value;
}

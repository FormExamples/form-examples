import type { GradingResult, MECCategory, MECStatus, RiskLevel } from './types';

/** Calculate BMI from weight (kg) and height (cm). Returns null if inputs are invalid. */
export function calculateBMI(weightKg: number | null, heightCm: number | null): number | null {
  if (
    !weightKg ||
    !heightCm ||
    !Number.isFinite(weightKg) ||
    !Number.isFinite(heightCm) ||
    weightKg <= 0 ||
    heightCm <= 0
  )
    return null;
  const heightM = heightCm / 100;
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
  return Number.isFinite(bmi) && bmi > 0 ? bmi : null;
}

/** Get BMI category label. */
export function bmiCategory(bmi: number | null): string {
  if (bmi === null) return '';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  if (bmi < 35) return 'Obese Class I';
  if (bmi < 40) return 'Obese Class II';
  return 'Obese Class III (Morbid)';
}

/** Calculate age from date of birth string. */
export function calculateAge(dob: string): number | null {
  if (typeof dob !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const birth = new Date(dob);
  const today = new Date().toISOString().slice(0, 10);
  if (isNaN(birth.getTime()) || birth.toISOString().slice(0, 10) !== dob || dob > today)
    return null;
  const years = Number(today.slice(0, 4)) - birth.getUTCFullYear();
  return years - (today.slice(5) < dob.slice(5) ? 1 : 0);
}

/** MEC category short label: "MEC 3", "At least MEC 3" or "Incomplete". */
export function mecCategoryShort(mec: MECCategory | null, status: MECStatus = 'final'): string {
  if (mec === null) return 'Incomplete';
  return status === 'at-least' ? `At least MEC ${mec}` : `MEC ${mec}`;
}

/** UK MEC category label, with its meaning. */
export function mecCategoryLabel(mec: MECCategory | null, status: MECStatus = 'final'): string {
  const label = mecCategoryShort(mec, status);
  switch (mec) {
    case 1:
      return `${label} - No restriction`;
    case 2:
      return `${label} - Advantages outweigh risks`;
    case 3:
      return `${label} - Risks outweigh advantages`;
    case 4:
      return `${label} - Unacceptable health risk`;
    default:
      return label;
  }
}

/** Overall risk of a result: "High Risk", "At least High Risk" or "Incomplete". */
export function overallRiskLabel(result: GradingResult): string {
  const label = riskLevelLabel(result.overallRisk);
  return result.provisional ? `At least ${label}` : label;
}

/** Overall risk level label. */
export function riskLevelLabel(risk: RiskLevel): string {
  switch (risk) {
    case 'low':
      return 'Low Risk';
    case 'moderate':
      return 'Moderate Risk';
    case 'high':
      return 'High Risk';
    case 'critical':
      return 'Critical Risk';
    default:
      return 'Incomplete';
  }
}

/** MEC classification colour class (used by Badge component). */
export function mecClassColor(mec: number | null): string {
  switch (mec) {
    case 1:
      return 'bg-success text-success-content border-success';
    case 2:
      return 'bg-warning text-warning-content border-warning';
    case 3:
      return 'bg-warning text-warning-content border-warning';
    case 4:
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Risk level colour class. */
export function riskLevelColor(risk: RiskLevel): string {
  switch (risk) {
    case 'low':
      return 'bg-success text-success-content border-success';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-warning text-warning-content border-warning';
    case 'critical':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Contraceptive method display name. */
export function methodDisplayName(method: string): string {
  const names: Record<string, string> = {
    coc: 'Combined Hormonal Contraception: pill, patch, ring (CHC)',
    pop: 'Progestogen-Only Pill (POP)',
    implant: 'Contraceptive Implant',
    injection: 'Injectable Contraception',
    iud: 'Copper IUD',
    ius: 'Hormonal IUS (Mirena)'
  };
  return names[method] || method;
}

/** Contraceptive method short name. */
export function methodShortName(method: string): string {
  const names: Record<string, string> = {
    coc: 'CHC',
    pop: 'POP',
    implant: 'Implant',
    injection: 'Injection',
    iud: 'Cu-IUD',
    ius: 'IUS'
  };
  return names[method] || method;
}

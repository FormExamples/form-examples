import type { HRTEvaluation, HRTRiskClassification, MRSResult, MRSSeverity } from './types';

/** Calculate BMI from weight (kg) and height (cm). Returns null if inputs are invalid. */
export function calculateBMI(weightKg: number | null, heightCm: number | null): number | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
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
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/** MRS total: "13/44", or "At least 9/44" while items are unanswered. */
export function mrsTotalLabel(result: MRSResult): string {
  return result.totalScore === null
    ? `At least ${result.minimumScore}/44`
    : `${result.totalScore}/44`;
}

/** MRS severity of a result: "Moderate Symptoms (9-16)", "At least ..." or "Incomplete". */
export function mrsResultLabel(result: MRSResult): string {
  const label = mrsSeverityLabel(result.severity);
  return result.provisional ? `At least ${label}` : label;
}

/** Subscale score: "5/16" or "Incomplete". */
export function subscaleLabel(score: number | null, maximum: number): string {
  return score === null ? 'Incomplete' : `${score}/${maximum}`;
}

/** HRT risk classification of a result: "Cautious", "At least Cautious" or "Incomplete". */
export function riskResultLabel(result: HRTEvaluation): string {
  if (result.riskClassification === '') return 'Incomplete';
  return result.riskProvisional
    ? `At least ${result.riskClassification}`
    : result.riskClassification;
}

/** MRS severity label with score range. */
export function mrsSeverityLabel(severity: MRSSeverity): string {
  switch (severity) {
    case 'No/Minimal':
      return 'No/Minimal Symptoms (0-4)';
    case 'Mild':
      return 'Mild Symptoms (5-8)';
    case 'Moderate':
      return 'Moderate Symptoms (9-16)';
    case 'Severe':
      return 'Severe Symptoms (17-44)';
    default:
      return 'Incomplete';
  }
}

/** MRS severity colour class. */
export function mrsSeverityColor(severity: MRSSeverity): string {
  switch (severity) {
    case 'No/Minimal':
      return 'bg-success text-success-content border-success';
    case 'Mild':
      return 'bg-warning text-warning-content border-warning';
    case 'Moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'Severe':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** HRT risk classification label. */
export function riskClassificationLabel(classification: HRTRiskClassification): string {
  switch (classification) {
    case 'Favourable':
      return 'Favourable - Benefits likely outweigh risks';
    case 'Acceptable':
      return 'Acceptable - Benefits may outweigh risks with monitoring';
    case 'Cautious':
      return 'Cautious - Careful risk-benefit analysis required';
    case 'Contraindicated':
      return 'Contraindicated - Absolute contraindication(s) present';
    default:
      return 'Withheld until every contraindication and caution question is answered';
  }
}

/** HRT risk classification colour class. */
export function riskClassificationColor(classification: HRTRiskClassification): string {
  switch (classification) {
    case 'Favourable':
      return 'bg-success text-success-content border-success';
    case 'Acceptable':
      return 'bg-warning text-warning-content border-warning';
    case 'Cautious':
      return 'bg-warning text-warning-content border-warning';
    case 'Contraindicated':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** MRS item score label. */
export function mrsScoreLabel(score: number): string {
  switch (score) {
    case 0:
      return 'None (0)';
    case 1:
      return 'Mild (1)';
    case 2:
      return 'Moderate (2)';
    case 3:
      return 'Severe (3)';
    case 4:
      return 'Very Severe (4)';
    default:
      return `${score}`;
  }
}

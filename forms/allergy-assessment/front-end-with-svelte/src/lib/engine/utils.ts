import type { AssessmentData, AllergyReactionSeverity } from './types';

/** Calculate BMI from weight (kg) and height (cm). Returns null if inputs are invalid. */
export function calculateBMI(weightKg: number | null, heightCm: number | null): number | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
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

/** Severity level label. */
export function severityLabel(level: string): string {
  switch (level) {
    case 'mild':
      return 'Mild - no systemic or severe reaction recorded';
    case 'moderate':
      return 'Moderate - systemic, non-life-threatening, or raised risk';
    case 'severe':
      return 'Severe - anaphylaxis risk';
    default:
      return 'Incomplete - a question that could raise the severity is not answered';
  }
}

/** The overall severity as shown: "Incomplete", "At least moderate", or the level. */
export function severityText(level: string, provisional: boolean): string {
  if (level === '') return 'Incomplete';
  if (provisional) return `At least ${level}`;
  return level.charAt(0).toUpperCase() + level.slice(1);
}

/** The burden score as shown. It counts what is recorded, so it can only grow. */
export function burdenText(score: number, missingItems: string[]): string {
  if (missingItems.length === 0) return String(score);
  return score === 0 ? 'Incomplete' : `At least ${score}`;
}

/** Severity level colour class. */
export function severityColor(level: string): string {
  switch (level) {
    case 'mild':
      return 'bg-success text-success-content border-success';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'severe':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Numeric weight for an allergy reaction severity. */
export function severityWeight(severity: AllergyReactionSeverity): number {
  switch (severity) {
    case 'mild':
      return 1;
    case 'moderate':
      return 2;
    case 'severe':
      return 3;
    case 'anaphylaxis':
      return 4;
    default:
      return 0;
  }
}

/** Calculate Allergy Burden Score: count of confirmed allergies weighted by severity. */
export function calculateAllergyBurdenScore(data: AssessmentData): number {
  let score = 0;

  for (const item of data.drugAllergies.drugAllergies) {
    if (item.allergen) {
      score += severityWeight(item.severity) || 1;
    }
  }

  for (const item of data.foodAllergies.foodAllergies) {
    if (item.allergen) {
      score += severityWeight(item.severity) || 1;
    }
  }

  // Environmental allergens count as individual allergens
  const envAllergies = data.environmentalAllergies;
  if (envAllergies.pollenAllergy === 'yes') score += 1;
  if (envAllergies.dustMiteAllergy === 'yes') score += 1;
  if (envAllergies.mouldAllergy === 'yes') score += 1;
  if (envAllergies.animalDanderAllergy === 'yes') score += 1;
  if (envAllergies.latexAllergy === 'yes') score += 2; // Latex allergy weighted higher
  if (envAllergies.insectStingAllergy === 'yes') {
    score += severityWeight(envAllergies.insectStingSeverity) || 1;
  }

  return score;
}

/** Count total confirmed allergens across all categories. */
export function countAllergens(data: AssessmentData): number {
  let count = 0;

  count += data.drugAllergies.drugAllergies.filter((a) => a.allergen).length;
  count += data.foodAllergies.foodAllergies.filter((a) => a.allergen).length;

  const env = data.environmentalAllergies;
  if (env.pollenAllergy === 'yes') count++;
  if (env.dustMiteAllergy === 'yes') count++;
  if (env.mouldAllergy === 'yes') count++;
  if (env.animalDanderAllergy === 'yes') count++;
  if (env.latexAllergy === 'yes') count++;
  if (env.insectStingAllergy === 'yes') count++;

  return count;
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

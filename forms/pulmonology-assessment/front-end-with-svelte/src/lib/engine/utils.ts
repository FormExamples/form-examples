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

/** GOLD stage label. */
export function goldStageLabel(stage: number): string {
  switch (stage) {
    case 1:
      return 'GOLD I - Mild';
    case 2:
      return 'GOLD II - Moderate';
    case 3:
      return 'GOLD III - Severe';
    case 4:
      return 'GOLD IV - Very Severe';
    default:
      return `GOLD ${stage}`;
  }
}

/** GOLD stage colour class. */
export function goldStageColor(stage: number | null): string {
  switch (stage) {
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

/** GOLD A/B/E group label. */
export function abcdGroupLabel(group: string): string {
  switch (group) {
    case 'A':
      return 'Group A - Low risk, fewer symptoms';
    case 'B':
      return 'Group B - Low risk, more symptoms';
    case 'E':
      return 'Group E - Exacerbation history';
    default:
      return `Group ${group}`;
  }
}

/** What to show for the GOLD grade, including when there is none. */
export function goldResultLabel(status: string, stage: number | null): string {
  if (status === 'not-copd') return 'Not COPD by GOLD spirometry (FEV1/FVC 0.70 or more)';
  return stage === null ? 'Incomplete' : goldStageLabel(stage);
}

/** What to show for the GOLD group, including when there is none. */
export function goldGroupLabel(status: string, group: string): string {
  if (status === 'not-copd') return 'Not applicable';
  return group === '' ? 'Incomplete' : abcdGroupLabel(group);
}

/** CAT impact band: under 10 low, 10-20 medium, 21-30 high, over 30 very high. */
export function catImpactLabel(score: number | null): string {
  if (score === null) return '';
  if (score < 10) return 'Low impact';
  if (score <= 20) return 'Medium impact';
  if (score <= 30) return 'High impact';
  return 'Very high impact';
}

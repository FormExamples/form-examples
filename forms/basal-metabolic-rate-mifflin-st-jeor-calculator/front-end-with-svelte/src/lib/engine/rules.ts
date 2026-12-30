import type { AssessmentData, FiredRule } from './types.js';

const ACT_MULT: Record<string, number> = {
  sedentary: 1.2,
  'lightly-active': 1.375,
  'moderately-active': 1.55,
  'very-active': 1.725,
  'extra-active': 1.9
};

export function evaluateBmr(data: Partial<AssessmentData>) {
  const d = data || {};
  const n = d.nutrition || ({} as Partial<AssessmentData['nutrition']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const age =
    typeof n.ageYears === 'number' && Number.isFinite(n.ageYears) && n.ageYears > 0
      ? n.ageYears
      : null;
  const wt =
    typeof n.weightKg === 'number' && Number.isFinite(n.weightKg) && n.weightKg > 0
      ? n.weightKg
      : null;
  const ht =
    typeof n.heightCm === 'number' && Number.isFinite(n.heightCm) && n.heightCm > 0
      ? n.heightCm
      : null;
  const sex = n.sex || '';
  const act = n.activityLevel || '';

  if (age === null) missingItems.push('Age (years)');
  if (wt === null) missingItems.push('Body weight (kg)');
  if (ht === null) missingItems.push('Height (cm)');
  if (!sex) missingItems.push('Biological sex');
  if (!act || !(act in ACT_MULT)) missingItems.push('Physical activity multiplier');

  let bmr: number | null = null;
  let tdee: number | null = null;
  let bmi: number | null = null;
  if (age !== null && wt !== null && ht !== null && sex && act && act in ACT_MULT) {
    const offset = sex === 'male' ? 5 : -161;
    bmr = Math.max(400, Math.round(10 * wt + 6.25 * ht - 5 * age + offset));
    tdee = Math.round(bmr * ACT_MULT[act]);
    const htM = ht / 100;
    bmi = Math.round((wt / (htM * htM)) * 10) / 10;
    firedRules.push({
      id: 'R-BMR-MSJ',
      instrument: 'mifflin-st-jeor',
      points: tdee,
      band: '',
      category: 'energy-requirement',
      description: `Mifflin-St Jeor BMR = ${bmr} kcal/day; TDEE (${act}, ×${ACT_MULT[act]}) = ${tdee} kcal/day (BMI ${bmi} kg/m²).`
    });
  }
  return { bmr, tdee, bmi, firedRules, missingItems };
}

import type { MRCGrade } from './types';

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

/** The published MRC Dyspnoea Scale statements (Fletcher et al., 1959). */
export const MRC_STATEMENTS: Record<MRCGrade, string> = {
  1: 'Not troubled by breathlessness except on strenuous exercise',
  2: 'Short of breath when hurrying on the level or walking up a slight hill',
  3: 'Walks slower than people of the same age on the level because of breathlessness, or has to stop for breath when walking at own pace',
  4: 'Stops for breath after walking about 100 m or after a few minutes on the level',
  5: 'Too breathless to leave the house, or breathless when dressing or undressing'
};

/** The grade to show; "Incomplete" when it is not recorded. */
export function mrcGradeName(grade: MRCGrade | null): string {
  return grade === null ? 'Incomplete' : `MRC ${grade}`;
}

/** The published statement for a grade. */
export function mrcGradeLabel(grade: MRCGrade | null): string {
  return grade === null ? 'The MRC dyspnoea grade is not recorded' : MRC_STATEMENTS[grade];
}

/** MRC grade colour class. */
export function mrcGradeColor(grade: MRCGrade | null): string {
  switch (grade) {
    case 1:
      return 'bg-success text-success-content border-success';
    case 2:
    case 3:
      return 'bg-warning text-warning-content border-warning';
    case 4:
    case 5:
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

export type StopBangKey =
  | 'osaScreenSnoring'
  | 'osaScreenTired'
  | 'osaScreenObservedApnoea'
  | 'osaScreenHypertension'
  | 'osaScreenBMIOver35'
  | 'osaScreenAge50Plus'
  | 'osaScreenNeckOver40cm'
  | 'osaScreenMale';

/** The eight STOP-Bang items, in the published order. Each "yes" scores 1. */
export const STOP_BANG_ITEMS: { key: StopBangKey; name: string; question: string }[] = [
  { key: 'osaScreenSnoring', name: 'snoring', question: 'Do you SNORE loudly?' },
  {
    key: 'osaScreenTired',
    name: 'tiredness',
    question: 'Do you feel TIRED or sleepy during the day?'
  },
  {
    key: 'osaScreenObservedApnoea',
    name: 'observed apnoea',
    question: 'Has anyone OBSERVED you stop breathing during sleep?'
  },
  {
    key: 'osaScreenHypertension',
    name: 'high blood pressure',
    question: 'Do you have, or are you being treated for, high blood PRESSURE?'
  },
  { key: 'osaScreenBMIOver35', name: 'BMI', question: 'Is your BMI over 35?' },
  { key: 'osaScreenAge50Plus', name: 'age', question: 'Are you older than 50?' },
  {
    key: 'osaScreenNeckOver40cm',
    name: 'neck size',
    question: 'Is your neck circumference over 40 cm?'
  },
  { key: 'osaScreenMale', name: 'sex', question: 'Are you male?' }
];

export interface StopBangResult {
  /** The total out of 8, or null while an item is unanswered. */
  score: number | null;
  yesCount: number;
  missing: string[];
  /** '' while a low band is withheld because an item is unanswered. */
  band: 'low' | 'intermediate' | 'high' | '';
  /** True when an unanswered item could raise the band. */
  provisional: boolean;
  /** The text to show. */
  label: string;
}

/** STOP-Bang (Chung et al., 2008): 0-2 low, 3-4 intermediate, 5-8 high risk of OSA. */
export function stopBang(answers: Record<StopBangKey, string>): StopBangResult {
  const yesCount = STOP_BANG_ITEMS.filter((item) => answers[item.key] === 'yes').length;
  const missing = STOP_BANG_ITEMS.filter(
    (item) => answers[item.key] !== 'yes' && answers[item.key] !== 'no'
  ).map((item) => item.name);
  const complete = missing.length === 0;

  let band: StopBangResult['band'];
  if (yesCount >= 5) band = 'high';
  else if (yesCount >= 3) band = 'intermediate';
  else band = complete ? 'low' : '';
  const provisional = !complete && band === 'intermediate';

  const count = complete ? `${yesCount}/8` : `at least ${yesCount}/8`;
  let label: string;
  if (missing.length === STOP_BANG_ITEMS.length) label = 'Not answered';
  else if (band === '') label = `Incomplete (${missing.length} of 8 items not answered)`;
  else label = `${count} (${provisional ? 'at least ' : ''}${band} risk of OSA)`;

  return { score: complete ? yesCount : null, yesCount, missing, band, provisional, label };
}

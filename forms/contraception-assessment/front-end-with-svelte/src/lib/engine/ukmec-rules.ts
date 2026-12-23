import type { AssessmentData, SmokingStatus, UKMECCategory } from './types';
import { calculateAge, daysSince } from './utils';

// The UKMEC categories used by this form, and the answers that select them.
//
// Source: FSRH, UK Medical Eligibility Criteria for Contraceptive Use, UKMEC 2016
// (amended September 2019), summary table. See doc/eligibility-criteria.md.
//
//   1 = No restriction
//   2 = Advantages outweigh risks
//   3 = Risks outweigh advantages
//   4 = Unacceptable health risk
//
// UKMEC gives one set of categories for all combined hormonal contraception (CHC),
// so the pill, the patch and the ring always have the same category.
//
// Several questions on this form cover conditions that UKMEC splits. For those the
// row holds the most restrictive category that could apply, and the text says so.

/** The six UKMEC columns, in the order of the category lists below. */
type Column = 'copper-iud' | 'lng-ius' | 'implant' | 'injectable' | 'progestogen-only-pill' | 'chc';
const columns: Column[] = [
  'copper-iud',
  'lng-ius',
  'implant',
  'injectable',
  'progestogen-only-pill',
  'chc'
];

type Categories = [
  UKMECCategory,
  UKMECCategory,
  UKMECCategory,
  UKMECCategory,
  UKMECCategory,
  UKMECCategory
];

export interface UKMECRow {
  /** At most 8 characters: rule IDs are stored in 20. */
  code: string;
  domain: string;
  description: string;
  categories: Categories;
  /** Categories for someone already using the method, where UKMEC gives higher ones. */
  continuation?: Categories;
}

const rows: Record<string, UKMECRow> = {
  ageUnder18: {
    code: 'AGE18',
    domain: 'Age',
    description: 'Aged under 18',
    categories: [2, 2, 1, 2, 1, 1]
  },
  ageUnder20: {
    code: 'AGE20',
    domain: 'Age',
    description: 'Aged 18 or 19',
    categories: [2, 2, 1, 1, 1, 1]
  },
  age40: {
    code: 'AGE40',
    domain: 'Age',
    description: 'Aged 40 to 45',
    categories: [1, 1, 1, 1, 1, 2]
  },
  ageOver45: {
    code: 'AGE46',
    domain: 'Age',
    description: 'Aged over 45',
    categories: [1, 1, 1, 2, 1, 2]
  },
  breastfeedingUnder6Weeks: {
    code: 'BF6W',
    domain: 'Postpartum',
    description: 'Breastfeeding, less than 6 weeks after delivery',
    categories: [1, 1, 1, 2, 1, 4]
  },
  breastfeedingUnder6Months: {
    code: 'BF6M',
    domain: 'Postpartum',
    description: 'Breastfeeding, 6 weeks to 6 months after delivery',
    categories: [1, 1, 1, 1, 1, 2]
  },
  postpartumUnder3Weeks: {
    code: 'PP3W',
    domain: 'Postpartum',
    description:
      'Not breastfeeding, less than 3 weeks after delivery (CHC is UKMEC 3 if there is no other risk factor for venous thromboembolism)',
    categories: [1, 1, 1, 2, 1, 4]
  },
  postpartumUnder6Weeks: {
    code: 'PP6W',
    domain: 'Postpartum',
    description:
      'Not breastfeeding, 3 to 6 weeks after delivery (CHC is UKMEC 2 and the injection UKMEC 1 if there is no other risk factor for venous thromboembolism)',
    categories: [1, 1, 1, 2, 1, 3]
  },
  postpartumIntrauterine: {
    code: 'PPIUD',
    domain: 'Postpartum',
    description: '48 hours to 4 weeks after delivery: intrauterine insertion',
    categories: [3, 3, 1, 1, 1, 1]
  },
  smokerUnder35: {
    code: 'SMOKE',
    domain: 'Smoking',
    description: 'Current smoker, aged under 35',
    categories: [1, 1, 1, 1, 1, 2]
  },
  lightSmoker35: {
    code: 'SMK35LT',
    domain: 'Smoking',
    description: 'Aged 35 or over, smoking fewer than 15 cigarettes a day',
    categories: [1, 1, 1, 1, 1, 3]
  },
  heavySmoker35: {
    code: 'SMK35HV',
    domain: 'Smoking',
    description: 'Aged 35 or over, smoking 15 or more cigarettes a day',
    categories: [1, 1, 1, 1, 1, 4]
  },
  formerSmoker35: {
    code: 'SMK35EX',
    domain: 'Smoking',
    description: 'Aged 35 or over, stopped smoking (UKMEC 2 if a year or more ago)',
    categories: [1, 1, 1, 1, 1, 3]
  },
  bmi30: {
    code: 'BMI30',
    domain: 'Obesity',
    description: 'BMI 30 to 34.9',
    categories: [1, 1, 1, 1, 1, 2]
  },
  bmi35: {
    code: 'BMI35',
    domain: 'Obesity',
    description: 'BMI 35 or over',
    categories: [1, 1, 1, 1, 1, 3]
  },
  cardiovascularFactors: {
    code: 'CVDMULT',
    domain: 'Cardiovascular',
    description:
      'More than one risk factor for cardiovascular disease (smoking, diabetes, hypertension, obesity, dyslipidaemia)',
    categories: [1, 2, 2, 3, 2, 3]
  },
  hypertensionControlled: {
    code: 'HTNCTRL',
    domain: 'Hypertension',
    description: 'Hypertension, blood pressure below 140/90 or not recorded',
    categories: [1, 1, 1, 2, 1, 3]
  },
  bloodPressure140: {
    code: 'HTN140',
    domain: 'Hypertension',
    description: 'Blood pressure 140 to 159 systolic, or 90 to 99 diastolic',
    categories: [1, 1, 1, 1, 1, 3]
  },
  bloodPressure160: {
    code: 'HTN160',
    domain: 'Hypertension',
    description: 'Blood pressure 160 or over systolic, or 100 or over diastolic',
    categories: [1, 1, 1, 2, 1, 4]
  },
  lipids: {
    code: 'LIPID',
    domain: 'Cardiovascular',
    description: 'Known dyslipidaemia',
    categories: [1, 2, 2, 2, 2, 2]
  },
  thromboembolism: {
    code: 'VTE',
    domain: 'Thromboembolism',
    description: 'History of deep vein thrombosis or other venous thromboembolism',
    categories: [1, 2, 2, 2, 2, 4]
  },
  migraineAura: {
    code: 'MIGAURA',
    domain: 'Migraine',
    description: 'Migraine with aura',
    categories: [1, 2, 2, 2, 2, 4]
  },
  breastCancer: {
    code: 'BRCA',
    domain: 'Breast cancer',
    description: 'Breast cancer, current (hormonal methods are UKMEC 3 if in the past)',
    categories: [1, 4, 4, 4, 4, 4]
  },
  liver: {
    code: 'LIVER',
    domain: 'Liver',
    description:
      'Liver disease, taken as severe cirrhosis or a liver tumour (other liver disease has lower categories)',
    categories: [1, 3, 3, 3, 3, 4]
  },
  diabetes: {
    code: 'DIAB',
    domain: 'Diabetes',
    description: 'Diabetes (CHC is UKMEC 2 if there is no vascular disease)',
    categories: [1, 2, 2, 2, 2, 3]
  },
  hiv: {
    code: 'HIV',
    domain: 'HIV',
    description: 'HIV (intrauterine methods are UKMEC 2 if the CD4 count is 200 or over)',
    categories: [3, 3, 1, 1, 1, 1]
  },
  heavyBleeding: {
    code: 'BLEED',
    domain: 'Menstrual',
    description: 'Heavy menstrual bleeding',
    categories: [2, 1, 2, 2, 2, 1],
    continuation: [2, 2, 2, 2, 2, 1]
  },
  dysmenorrhoea: {
    code: 'DYSMEN',
    domain: 'Menstrual',
    description: 'Severe dysmenorrhoea',
    categories: [2, 1, 1, 1, 1, 1]
  }
};

/** The heavier of the two smoking answers, so that one cannot hide the other. */
export function smokingStatus(data: AssessmentData): SmokingStatus {
  const order: SmokingStatus[] = ['', 'never', 'former', 'current-light', 'current-heavy'];
  const answers = [data.cardiovascularRisk.smoking, data.lifestyleFactors.smokingStatus];
  return answers.sort((a, b) => order.indexOf(b) - order.indexOf(a))[0];
}

/** Whole days since the last delivery, or null when there is no usable date. */
export function daysSinceDelivery(data: AssessmentData): number | null {
  const days = daysSince(data.reproductiveHistory.lastDeliveryDate);
  return days !== null && days >= 0 ? days : null;
}

/** The UKMEC rows that the answers select. */
export function selectRows(data: AssessmentData): UKMECRow[] {
  const found: UKMECRow[] = [];
  const age = calculateAge(data.demographics.dateOfBirth);
  const medical = data.medicalHistory;
  const cardio = data.cardiovascularRisk;
  const smoking = smokingStatus(data);
  const current = smoking === 'current-light' || smoking === 'current-heavy';

  if (age !== null) {
    if (age < 18) found.push(rows.ageUnder18);
    else if (age < 20) found.push(rows.ageUnder20);
    else if (age > 45) found.push(rows.ageOver45);
    else if (age >= 40) found.push(rows.age40);
  }

  const days = daysSinceDelivery(data);
  if (days !== null) {
    if (data.reproductiveHistory.breastfeeding === 'yes') {
      if (days < 42) found.push(rows.breastfeedingUnder6Weeks);
      else if (days < 183) found.push(rows.breastfeedingUnder6Months);
    } else if (data.reproductiveHistory.breastfeeding === 'no') {
      if (days < 21) found.push(rows.postpartumUnder3Weeks);
      else if (days < 42) found.push(rows.postpartumUnder6Weeks);
    }
    if (days >= 2 && days < 28) found.push(rows.postpartumIntrauterine);
  }

  if (current && (age === null || age < 35)) found.push(rows.smokerUnder35);
  else if (age !== null && age >= 35) {
    if (smoking === 'current-heavy') found.push(rows.heavySmoker35);
    else if (smoking === 'current-light') found.push(rows.lightSmoker35);
    else if (smoking === 'former') found.push(rows.formerSmoker35);
  }

  if (cardio.bmi !== null && cardio.bmi >= 35) found.push(rows.bmi35);
  else if (cardio.bmi !== null && cardio.bmi >= 30) found.push(rows.bmi30);

  const systolic = cardio.bloodPressureSystolic ?? 0;
  const diastolic = cardio.bloodPressureDiastolic ?? 0;
  if (systolic >= 160 || diastolic >= 100) found.push(rows.bloodPressure160);
  else if (systolic >= 140 || diastolic >= 90) found.push(rows.bloodPressure140);
  else if (medical.hypertension === 'yes') found.push(rows.hypertensionControlled);

  if (cardio.lipidDisorders === 'yes') found.push(rows.lipids);
  if (cardiovascularFactors(data).filter((f) => f === true).length > 1) {
    found.push(rows.cardiovascularFactors);
  }
  if (medical.dvtHistory === 'yes') found.push(rows.thromboembolism);
  if (medical.migraineWithAura === 'yes') found.push(rows.migraineAura);
  if (medical.breastCancer === 'yes') found.push(rows.breastCancer);
  if (medical.liverDisease === 'yes') found.push(rows.liver);
  if (medical.diabetes === 'yes') found.push(rows.diabetes);
  if (medical.hiv === 'yes') found.push(rows.hiv);

  const flow = data.menstrualHistory.flowHeaviness;
  if (flow === 'heavy' || flow === 'very-heavy') found.push(rows.heavyBleeding);
  if (data.menstrualHistory.dysmenorrhea === 'severe') found.push(rows.dysmenorrhoea);

  return found;
}

/** UKMEC's cardiovascular risk factors: true, false, or null when unanswered. */
function cardiovascularFactors(data: AssessmentData): (boolean | null)[] {
  const yesNo = (answer: string) => (answer === '' ? null : answer === 'yes');
  const cardio = data.cardiovascularRisk;
  const smoking = smokingStatus(data);
  const raised =
    (cardio.bloodPressureSystolic ?? 0) >= 140 || (cardio.bloodPressureDiastolic ?? 0) >= 90;
  return [
    smoking === '' ? null : smoking.startsWith('current'),
    yesNo(data.medicalHistory.diabetes),
    raised || yesNo(data.medicalHistory.hypertension),
    cardio.bmi === null ? null : cardio.bmi >= 30,
    yesNo(cardio.lipidDisorders)
  ];
}

/** An unanswered question, and the rows that its answer could still select. */
export interface OpenQuestion {
  label: string;
  rows: UKMECRow[];
}

/** The unanswered questions that UKMEC needs. */
export function openQuestions(data: AssessmentData): OpenQuestion[] {
  const open: OpenQuestion[] = [];
  const ask = (missing: boolean, label: string, ...possible: UKMECRow[]) => {
    if (missing) open.push({ label, rows: possible });
  };
  const reproductive = data.reproductiveHistory;
  const medical = data.medicalHistory;
  const cardio = data.cardiovascularRisk;
  const smoking = smokingStatus(data);

  const agePossible = [rows.ageUnder18, rows.ageOver45];
  if (smoking === 'current-heavy') agePossible.push(rows.heavySmoker35);
  if (smoking === 'current-light') agePossible.push(rows.lightSmoker35);
  if (smoking === 'former') agePossible.push(rows.formerSmoker35);
  ask(calculateAge(data.demographics.dateOfBirth) === null, 'Date of birth', ...agePossible);

  const delivered = reproductive.para !== null && reproductive.para > 0;
  const days = daysSinceDelivery(data);
  const postpartum = [
    rows.breastfeedingUnder6Weeks,
    rows.postpartumUnder3Weeks,
    rows.postpartumIntrauterine
  ];
  ask(
    days === null && reproductive.para === null && reproductive.breastfeeding !== 'yes',
    'Number of births',
    ...postpartum
  );
  ask(
    days === null && (delivered || reproductive.breastfeeding === 'yes'),
    'Date of last delivery',
    ...postpartum
  );
  ask(
    days !== null && days < 183 && reproductive.breastfeeding === '',
    'Breastfeeding',
    days !== null && days < 42 ? rows.breastfeedingUnder6Weeks : rows.breastfeedingUnder6Months
  );

  ask(data.menstrualHistory.flowHeaviness === '', 'Menstrual flow', rows.heavyBleeding);
  ask(data.menstrualHistory.dysmenorrhea === '', 'Dysmenorrhoea', rows.dysmenorrhoea);

  // An unanswered risk factor may also be the second one.
  const factors = cardiovascularFactors(data);
  const second = factors.filter((f) => f !== false).length > 1 ? [rows.cardiovascularFactors] : [];
  ask(medical.hypertension === '', 'Hypertension', rows.hypertensionControlled, ...second);
  ask(medical.migraineWithAura === '', 'Migraine with aura', rows.migraineAura);
  ask(medical.dvtHistory === '', 'Venous thromboembolism', rows.thromboembolism);
  ask(medical.breastCancer === '', 'Breast cancer', rows.breastCancer);
  ask(medical.liverDisease === '', 'Liver disease', rows.liver);
  ask(medical.diabetes === '', 'Diabetes', rows.diabetes, ...second);
  ask(medical.hiv === '', 'HIV', rows.hiv);
  ask(cardio.bmi === null, 'BMI', rows.bmi35, ...second);
  ask(smoking === '', 'Smoking', rows.heavySmoker35, ...second);
  ask(
    cardio.bloodPressureSystolic === null || cardio.bloodPressureDiastolic === null,
    'Blood pressure',
    rows.bloodPressure160,
    ...second
  );
  ask(cardio.lipidDisorders === '', 'Lipid disorders', rows.lipids, ...second);
  return open;
}

interface MethodRule {
  label: string;
  /** Rule ID ending. */
  suffix: string;
  /** null: UKMEC 2016 does not classify the method. */
  column: Column | null;
}

/** Every method on the form, in display order. */
export const methods: Record<string, MethodRule> = {
  'combined-oral': { label: 'Combined Oral Contraceptive (COC)', suffix: 'COC', column: 'chc' },
  'progestogen-only-pill': {
    label: 'Progestogen-Only Pill (POP)',
    suffix: 'POP',
    column: 'progestogen-only-pill'
  },
  injectable: { label: 'Injectable (DMPA)', suffix: 'DMPA', column: 'injectable' },
  implant: { label: 'Subdermal Implant', suffix: 'IMP', column: 'implant' },
  'copper-iud': { label: 'Copper IUD', suffix: 'CUIUD', column: 'copper-iud' },
  'lng-ius': { label: 'LNG-IUS (Hormonal Coil)', suffix: 'LNG', column: 'lng-ius' },
  patch: { label: 'Contraceptive Patch', suffix: 'PATCH', column: 'chc' },
  'vaginal-ring': { label: 'Vaginal Ring', suffix: 'RING', column: 'chc' },
  barrier: { label: 'Barrier Methods', suffix: 'BARR', column: null },
  'natural-methods': { label: 'Natural Family Planning', suffix: 'NFP', column: null },
  sterilisation: { label: 'Sterilisation', suffix: 'STER', column: null }
};

/** Contraceptive method display labels. */
export const methodLabels: Record<string, string> = Object.fromEntries(
  Object.entries(methods).map(([method, rule]) => [method, rule.label])
);

/** The category a row gives a method, or null when UKMEC does not classify the method. */
export function categoryFor(
  row: UKMECRow,
  method: string,
  currentMethod: string
): UKMECCategory | null {
  const column = methods[method].column;
  if (column === null) return null;
  const index = columns.indexOf(column);
  const starting = row.categories[index];
  if (method !== currentMethod || !row.continuation) return starting;
  return Math.max(starting, row.continuation[index]) as UKMECCategory;
}

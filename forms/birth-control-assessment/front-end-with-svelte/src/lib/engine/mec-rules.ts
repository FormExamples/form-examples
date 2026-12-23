import type { AssessmentData, MECCategory, MethodMEC } from './types';
import { calculateAge, calculateBMI } from './utils';

// The UK MEC categories used by this form, and the answers that select them.
//
// Source: FSRH, UK Medical Eligibility Criteria for Contraceptive Use, UKMEC 2016
// (amended September 2019), summary table. See doc/eligibility-criteria.md.
//
//   1 = No restriction
//   2 = Advantages outweigh risks
//   3 = Risks outweigh advantages
//   4 = Unacceptable health risk
//
// UK MEC gives one set of categories for all combined hormonal contraception (CHC):
// the `coc` result covers the pill, the patch and the ring.
//
// Several questions on this form cover conditions that UK MEC splits. For those the
// row holds the most restrictive category that could apply, and the text says so.
// Categories are those for starting a method.

export type Method = keyof MethodMEC;

/** The methods in the order of the category lists below, as in the UK MEC table. */
const columns: Method[] = ['iud', 'ius', 'implant', 'injection', 'pop', 'coc'];

type Categories = [MECCategory, MECCategory, MECCategory, MECCategory, MECCategory, MECCategory];

export interface MECRow {
  /** At most 14 characters: rule IDs are stored in 20. */
  code: string;
  category: string;
  description: string;
  categories: Categories;
}

export const mecRows: Record<string, MECRow> = {
  // ─── Age ─────────────────────────────────────────────────
  ageUnder18: {
    code: 'AGE18',
    category: 'Age',
    description: 'Aged under 18',
    categories: [2, 2, 1, 2, 1, 1]
  },
  ageUnder20: {
    code: 'AGE20',
    category: 'Age',
    description: 'Aged 18 or 19',
    categories: [2, 2, 1, 1, 1, 1]
  },
  age40: {
    code: 'AGE40',
    category: 'Age',
    description: 'Aged 40 to 45',
    categories: [1, 1, 1, 1, 1, 2]
  },
  ageOver45: {
    code: 'AGE46',
    category: 'Age',
    description: 'Aged over 45',
    categories: [1, 1, 1, 2, 1, 2]
  },
  // ─── After delivery ──────────────────────────────────────
  breastfeedingUnder6Weeks: {
    code: 'BF6W',
    category: 'Postpartum',
    description: 'Breastfeeding, less than 6 weeks after delivery',
    categories: [1, 1, 1, 2, 1, 4]
  },
  breastfeedingUnder6Months: {
    code: 'BF6M',
    category: 'Postpartum',
    description: 'Breastfeeding, 6 weeks to 6 months after delivery',
    categories: [1, 1, 1, 1, 1, 2]
  },
  postpartumUnder3Weeks: {
    code: 'PP3W',
    category: 'Postpartum',
    description:
      'Not breastfeeding, less than 3 weeks after delivery (CHC is UK MEC 3 if there is no other risk factor for venous thromboembolism)',
    categories: [1, 1, 1, 2, 1, 4]
  },
  postpartumUnder6Weeks: {
    code: 'PP6W',
    category: 'Postpartum',
    description:
      'Not breastfeeding, 3 to 6 weeks after delivery (CHC is UK MEC 2 and the injection UK MEC 1 if there is no other risk factor for venous thromboembolism)',
    categories: [1, 1, 1, 2, 1, 3]
  },
  postpartumIntrauterine: {
    code: 'PPIUD',
    category: 'Postpartum',
    description:
      'Less than 4 weeks after delivery: intrauterine insertion (UK MEC 1 within 48 hours)',
    categories: [3, 3, 1, 1, 1, 1]
  },
  // ─── Smoking and weight ──────────────────────────────────
  smokerUnder35: {
    code: 'SMOKE',
    category: 'Smoking',
    description: 'Current smoker, aged under 35',
    categories: [1, 1, 1, 1, 1, 2]
  },
  lightSmoker35: {
    code: 'SMK35LT',
    category: 'Smoking',
    description: 'Aged 35 or over, smoking fewer than 15 cigarettes a day',
    categories: [1, 1, 1, 1, 1, 3]
  },
  heavySmoker35: {
    code: 'SMK35HV',
    category: 'Smoking',
    description: 'Aged 35 or over, smoking 15 or more cigarettes a day',
    categories: [1, 1, 1, 1, 1, 4]
  },
  formerSmoker35: {
    code: 'SMK35EX',
    category: 'Smoking',
    description: 'Aged 35 or over, stopped smoking (UK MEC 2 if a year or more ago)',
    categories: [1, 1, 1, 1, 1, 3]
  },
  bmi30: {
    code: 'BMI30',
    category: 'BMI',
    description: 'BMI 30 to 34.9',
    categories: [1, 1, 1, 1, 1, 2]
  },
  bmi35: {
    code: 'BMI35',
    category: 'BMI',
    description: 'BMI 35 or over',
    categories: [1, 1, 1, 1, 1, 3]
  },
  // ─── Cardiovascular ──────────────────────────────────────
  cardiovascularFactors: {
    code: 'CVDMULT',
    category: 'Cardiovascular',
    description:
      'More than one risk factor for cardiovascular disease (smoking, diabetes, hypertension, obesity, high cholesterol)',
    categories: [1, 2, 2, 3, 2, 3]
  },
  hypertensionControlled: {
    code: 'HTNCTRL',
    category: 'Cardiovascular',
    description: 'Hypertension, blood pressure below 140/90 or not recorded',
    categories: [1, 1, 1, 2, 1, 3]
  },
  bloodPressure140: {
    code: 'HTN140',
    category: 'Cardiovascular',
    description: 'Blood pressure 140 to 159 systolic, or 90 to 99 diastolic',
    categories: [1, 1, 1, 1, 1, 3]
  },
  bloodPressure160: {
    code: 'HTN160',
    category: 'Cardiovascular',
    description: 'Blood pressure 160 or over systolic, or 100 or over diastolic',
    categories: [1, 1, 1, 2, 1, 4]
  },
  ischaemicHeartDisease: {
    code: 'IHD',
    category: 'Cardiovascular',
    description:
      'Ischaemic heart disease (the hormonal IUS, implant and progestogen-only pill are UK MEC 3 if it began during use)',
    categories: [1, 2, 2, 3, 2, 4]
  },
  stroke: {
    code: 'STROKE',
    category: 'Cardiovascular',
    description:
      'Stroke or transient ischaemic attack (the hormonal IUS, implant and progestogen-only pill are UK MEC 3 if it began during use)',
    categories: [1, 2, 2, 3, 2, 4]
  },
  valvularDisease: {
    code: 'VALVE',
    category: 'Cardiovascular',
    description: 'Valvular heart disease, uncomplicated',
    categories: [1, 1, 1, 1, 1, 2]
  },
  valvularComplicated: {
    code: 'VALVECOMP',
    category: 'Cardiovascular',
    description: 'Valvular heart disease with complications',
    categories: [2, 2, 1, 1, 1, 4]
  },
  lipids: {
    code: 'LIPID',
    category: 'Cardiovascular',
    description: 'High cholesterol',
    categories: [1, 2, 2, 2, 2, 2]
  },
  // ─── Thromboembolism ─────────────────────────────────────
  thromboembolism: {
    code: 'VTE',
    category: 'Thromboembolism',
    description: 'Previous deep vein thrombosis or pulmonary embolism',
    categories: [1, 2, 2, 2, 2, 4]
  },
  thrombophilia: {
    code: 'THROMBO',
    category: 'Thromboembolism',
    description: 'Known thrombophilia',
    categories: [1, 2, 2, 2, 2, 4]
  },
  familyThromboembolism: {
    code: 'FAMVTE',
    category: 'Thromboembolism',
    description:
      'Venous thromboembolism in a first-degree relative (UK MEC 2 if the relative was aged 45 or over)',
    categories: [1, 1, 1, 1, 1, 3]
  },
  immobility: {
    code: 'IMMOB',
    category: 'Thromboembolism',
    description: 'Prolonged immobility, not due to surgery',
    categories: [1, 1, 1, 1, 1, 3]
  },
  surgery: {
    code: 'SURG',
    category: 'Thromboembolism',
    description: 'Major surgery without prolonged immobilisation',
    categories: [1, 1, 1, 1, 1, 2]
  },
  surgeryImmobile: {
    code: 'SURGIMM',
    category: 'Thromboembolism',
    description: 'Major surgery with prolonged immobilisation',
    categories: [1, 2, 2, 2, 2, 4]
  },
  // ─── Medical history ─────────────────────────────────────
  migraineWithoutAura: {
    code: 'MIG',
    category: 'Migraine',
    description:
      'Migraine without aura (CHC is UK MEC 3 and the progestogen-only pill UK MEC 2 if it began during use)',
    categories: [1, 2, 2, 2, 1, 2]
  },
  migraineAura: {
    code: 'MIGAURA',
    category: 'Migraine',
    description: 'Migraine with aura, at any age',
    categories: [1, 2, 2, 2, 2, 4]
  },
  breastCancerCurrent: {
    code: 'BRCA',
    category: 'Breast cancer',
    description: 'Current breast cancer',
    categories: [1, 4, 4, 4, 4, 4]
  },
  breastCancerPast: {
    code: 'BRCAPAST',
    category: 'Breast cancer',
    description: 'Past breast cancer, however long ago',
    categories: [1, 3, 3, 3, 3, 3]
  },
  cervicalCancer: {
    code: 'CERVCA',
    category: 'Cervical cancer',
    description:
      'Cervical cancer, taken as awaiting treatment (intrauterine methods are UK MEC 3 after radical trachelectomy)',
    categories: [4, 4, 2, 2, 1, 2]
  },
  hepatitis: {
    code: 'HEP',
    category: 'Liver',
    description: 'Active viral hepatitis (CHC is UK MEC 2 to continue)',
    categories: [1, 1, 1, 1, 1, 3]
  },
  cirrhosis: {
    code: 'CIRRH',
    category: 'Liver',
    description: 'Cirrhosis, taken as severe (every method is UK MEC 1 if mild and compensated)',
    categories: [1, 3, 3, 3, 3, 4]
  },
  liverTumour: {
    code: 'LIVTUM',
    category: 'Liver',
    description:
      'Liver tumour, taken as adenoma or carcinoma (hormonal methods are UK MEC 2 for focal nodular hyperplasia)',
    categories: [1, 3, 3, 3, 3, 4]
  },
  gallbladder: {
    code: 'GALL',
    category: 'Gallbladder',
    description:
      'Gallbladder disease (CHC is UK MEC 2 if it causes no symptoms or was treated by cholecystectomy)',
    categories: [1, 2, 2, 2, 2, 3]
  },
  bowelDisease: {
    code: 'IBD',
    category: 'Bowel',
    description: 'Inflammatory bowel disease',
    categories: [1, 1, 1, 1, 2, 2]
  },
  lupus: {
    code: 'SLE',
    category: 'SLE',
    description: 'Systemic lupus erythematosus',
    categories: [1, 2, 2, 2, 2, 2]
  },
  lupusAntibodies: {
    code: 'SLEAPL',
    category: 'SLE',
    description: 'Systemic lupus erythematosus with antiphospholipid antibodies',
    categories: [1, 2, 2, 2, 2, 4]
  },
  diabetes: {
    code: 'DIAB',
    category: 'Diabetes',
    description: 'Diabetes without vascular complications',
    categories: [1, 2, 2, 2, 2, 2]
  },
  diabetesVascular: {
    code: 'DIABVASC',
    category: 'Diabetes',
    description: 'Diabetes with vascular complications',
    categories: [1, 2, 2, 2, 2, 3]
  },
  sti: {
    code: 'STI',
    category: 'Sexual health',
    description:
      'Sexually transmitted infection, taken as gonorrhoea or symptomatic chlamydia (lower for other infections)',
    categories: [4, 4, 1, 1, 1, 1]
  },
  // ─── Menstrual ───────────────────────────────────────────
  irregularBleeding: {
    code: 'IRREG',
    category: 'Menstrual',
    description: 'Irregular cycle',
    categories: [1, 1, 2, 2, 2, 1]
  },
  heavyBleeding: {
    code: 'HEAVY',
    category: 'Menstrual',
    description: 'Heavy menstrual bleeding (the hormonal IUS is UK MEC 2 to continue)',
    categories: [2, 1, 2, 2, 2, 1]
  },
  unexplainedBleeding: {
    code: 'UNEXPL',
    category: 'Menstrual',
    description:
      'Bleeding between periods or after intercourse, taken as unexplained until it is investigated',
    categories: [4, 4, 3, 3, 2, 2]
  },
  dysmenorrhoea: {
    code: 'DYSMEN',
    category: 'Menstrual',
    description: 'Severe dysmenorrhoea',
    categories: [2, 1, 1, 1, 1, 1]
  }
};

/** Whether the patient smokes: either smoking question can say so. */
function isSmoker(data: AssessmentData): boolean {
  const lifestyle = data.lifestyleAssessment;
  return lifestyle.smoking === 'current' || lifestyle.ageOver35Smoker === 'yes';
}

/** Whether the patient is 35 or over, or null when nothing on the form says. */
function isOver35(data: AssessmentData): boolean | null {
  const age = calculateAge(data.demographics.dateOfBirth);
  if (age !== null) return age >= 35;
  return data.lifestyleAssessment.ageOver35Smoker === 'yes' ? true : null;
}

/** BMI, from the recorded value or else from weight and height. */
function bodyMassIndex(data: AssessmentData): number | null {
  const { bmi, weight, height } = data.demographics;
  return bmi ?? calculateBMI(weight, height);
}

/** The UK MEC rows that the answers select. */
export function selectRows(data: AssessmentData): MECRow[] {
  const found: MECRow[] = [];
  const add = (applies: boolean, row: MECRow) => {
    if (applies) found.push(row);
  };
  const age = calculateAge(data.demographics.dateOfBirth);
  const medical = data.medicalHistory;
  const cardio = data.cardiovascularRisk;
  const clots = data.thromboembolismRisk;
  const menstrual = data.menstrualHistory;
  const preferences = data.contraceptivePreferences;

  if (age !== null) {
    if (age < 18) found.push(mecRows.ageUnder18);
    else if (age < 20) found.push(mecRows.ageUnder20);
    else if (age > 45) found.push(mecRows.ageOver45);
    else if (age >= 40) found.push(mecRows.age40);
  }

  const weeks = preferences.postpartumWeeks;
  if (weeks !== null) {
    if (preferences.breastfeeding === 'yes') {
      if (weeks < 6) found.push(mecRows.breastfeedingUnder6Weeks);
      else if (weeks < 26) found.push(mecRows.breastfeedingUnder6Months);
    } else if (preferences.breastfeeding === 'no') {
      if (weeks < 3) found.push(mecRows.postpartumUnder3Weeks);
      else if (weeks < 6) found.push(mecRows.postpartumUnder6Weeks);
    }
    add(weeks < 4, mecRows.postpartumIntrauterine);
  }

  const over35 = isOver35(data);
  if (isSmoker(data)) {
    if (over35 !== true) found.push(mecRows.smokerUnder35);
    else if ((data.lifestyleAssessment.cigarettesPerDay ?? 0) >= 15) {
      found.push(mecRows.heavySmoker35);
    } else found.push(mecRows.lightSmoker35);
  } else
    add(
      data.lifestyleAssessment.smoking === 'ex-smoker' && over35 === true,
      mecRows.formerSmoker35
    );

  const bmi = bodyMassIndex(data);
  if (bmi !== null && bmi >= 35) found.push(mecRows.bmi35);
  else if (bmi !== null && bmi >= 30) found.push(mecRows.bmi30);

  const systolic = cardio.systolicBP ?? 0;
  const diastolic = cardio.diastolicBP ?? 0;
  if (systolic >= 160 || diastolic >= 100) found.push(mecRows.bloodPressure160);
  else if (systolic >= 140 || diastolic >= 90) found.push(mecRows.bloodPressure140);
  else if (cardio.hypertension === 'yes') found.push(mecRows.hypertensionControlled);

  add(cardio.ischaemicHeartDisease === 'yes', mecRows.ischaemicHeartDisease);
  add(cardio.strokeHistory === 'yes', mecRows.stroke);
  if (cardio.valvularHeartDisease === 'yes') {
    found.push(
      cardio.valvularComplications === 'yes' ? mecRows.valvularComplicated : mecRows.valvularDisease
    );
  }
  add(cardio.hyperlipidaemia === 'yes', mecRows.lipids);
  add(
    cardiovascularFactors(data).filter((f) => f === true).length > 1,
    mecRows.cardiovascularFactors
  );

  add(clots.previousDVT === 'yes' || clots.previousPE === 'yes', mecRows.thromboembolism);
  add(clots.knownThrombophilia === 'yes', mecRows.thrombophilia);
  add(cardio.familyHistoryVTE === 'yes', mecRows.familyThromboembolism);
  if (clots.recentMajorSurgery === 'yes') {
    found.push(clots.immobilityRisk === 'yes' ? mecRows.surgeryImmobile : mecRows.surgery);
  } else add(clots.immobilityRisk === 'yes', mecRows.immobility);

  if (medical.migraineWithAura === 'yes' && medical.migraine !== 'no') {
    found.push(mecRows.migraineAura);
  } else add(medical.migraine === 'yes', mecRows.migraineWithoutAura);

  add(medical.breastCancer === 'current', mecRows.breastCancerCurrent);
  add(medical.breastCancer.startsWith('past'), mecRows.breastCancerPast);
  add(medical.cervicalCancer === 'yes', mecRows.cervicalCancer);
  add(medical.liverDisease === 'active-hepatitis', mecRows.hepatitis);
  add(medical.liverDisease === 'cirrhosis', mecRows.cirrhosis);
  add(medical.liverDisease === 'liver-tumour', mecRows.liverTumour);
  add(medical.gallbladderDisease === 'yes', mecRows.gallbladder);
  add(medical.inflammatoryBowelDisease === 'yes', mecRows.bowelDisease);
  if (medical.sle === 'yes') {
    found.push(medical.sleAntiphospholipid === 'yes' ? mecRows.lupusAntibodies : mecRows.lupus);
  }
  if (hasDiabetes(data)) {
    found.push(
      medical.diabetesComplications === 'yes' ? mecRows.diabetesVascular : mecRows.diabetes
    );
  }
  add(medical.sti === 'yes', mecRows.sti);

  add(menstrual.cycleRegularity === 'irregular', mecRows.irregularBleeding);
  add(menstrual.flowHeaviness === 'heavy', mecRows.heavyBleeding);
  add(
    menstrual.intermenstrualBleeding === 'yes' || menstrual.postcoitalBleeding === 'yes',
    mecRows.unexplainedBleeding
  );
  add(menstrual.dysmenorrhoea === 'severe', mecRows.dysmenorrhoea);

  return found;
}

/** Type 1 or type 2. Past gestational diabetes is UK MEC 1 for every method. */
function hasDiabetes(data: AssessmentData): boolean {
  return ['type-1', 'type-2'].includes(data.medicalHistory.diabetes);
}

/** UK MEC's cardiovascular risk factors: true, false, or null when unanswered. */
function cardiovascularFactors(data: AssessmentData): (boolean | null)[] {
  const yesNo = (answer: string) => (answer === '' ? null : answer === 'yes');
  const cardio = data.cardiovascularRisk;
  const bmi = bodyMassIndex(data);
  const raised = (cardio.systolicBP ?? 0) >= 140 || (cardio.diastolicBP ?? 0) >= 90;
  return [
    isSmoker(data) || (data.lifestyleAssessment.smoking === '' ? null : false),
    data.medicalHistory.diabetes === '' ? null : hasDiabetes(data),
    raised || yesNo(cardio.hypertension),
    bmi === null ? null : bmi >= 30,
    yesNo(cardio.hyperlipidaemia)
  ];
}

/** An unanswered question, and the rows that its answer could still select. */
export interface OpenQuestion {
  label: string;
  rows: MECRow[];
}

/** The unanswered questions that UK MEC needs. */
export function openQuestions(data: AssessmentData): OpenQuestion[] {
  const open: OpenQuestion[] = [];
  const ask = (missing: boolean, label: string, ...possible: MECRow[]) => {
    if (missing) open.push({ label, rows: possible });
  };
  const medical = data.medicalHistory;
  const cardio = data.cardiovascularRisk;
  const clots = data.thromboembolismRisk;
  const menstrual = data.menstrualHistory;
  const lifestyle = data.lifestyleAssessment;
  const preferences = data.contraceptivePreferences;
  const smoker = isSmoker(data);

  const agePossible = [mecRows.ageUnder18, mecRows.ageOver45];
  if (smoker) agePossible.push(mecRows.heavySmoker35);
  if (lifestyle.smoking === 'ex-smoker') agePossible.push(mecRows.formerSmoker35);
  ask(calculateAge(data.demographics.dateOfBirth) === null, 'Date of birth', ...agePossible);

  // An unanswered risk factor may also be the second one.
  const factors = cardiovascularFactors(data);
  const second =
    factors.filter((f) => f !== false).length > 1 ? [mecRows.cardiovascularFactors] : [];
  ask(bodyMassIndex(data) === null, 'Weight and height', mecRows.bmi35, ...second);

  ask(menstrual.cycleRegularity === '', 'Cycle regularity', mecRows.irregularBleeding);
  ask(menstrual.flowHeaviness === '', 'Flow heaviness', mecRows.heavyBleeding);
  ask(
    menstrual.intermenstrualBleeding === '',
    'Bleeding between periods',
    mecRows.unexplainedBleeding
  );
  ask(
    menstrual.postcoitalBleeding === '',
    'Bleeding after intercourse',
    mecRows.unexplainedBleeding
  );
  ask(menstrual.dysmenorrhoea === '', 'Period pain', mecRows.dysmenorrhoea);

  ask(medical.migraine === '', 'Migraine', mecRows.migraineWithoutAura, mecRows.migraineAura);
  ask(
    medical.migraine === 'yes' && medical.migraineWithAura === '',
    'Migraine aura',
    mecRows.migraineAura
  );
  ask(medical.breastCancer === '', 'Breast cancer', mecRows.breastCancerCurrent);
  ask(medical.cervicalCancer === '', 'Cervical cancer', mecRows.cervicalCancer);
  ask(medical.liverDisease === '', 'Liver disease', mecRows.cirrhosis);
  ask(medical.gallbladderDisease === '', 'Gallbladder disease', mecRows.gallbladder);
  ask(medical.inflammatoryBowelDisease === '', 'Inflammatory bowel disease', mecRows.bowelDisease);
  ask(medical.sle === '', 'Systemic lupus erythematosus', mecRows.lupusAntibodies);
  ask(
    medical.sle === 'yes' && medical.sleAntiphospholipid === '',
    'Antiphospholipid antibodies',
    mecRows.lupusAntibodies
  );
  ask(medical.diabetes === '', 'Diabetes', mecRows.diabetesVascular, ...second);
  ask(
    hasDiabetes(data) && medical.diabetesComplications === '',
    'Diabetes complications',
    mecRows.diabetesVascular
  );
  ask(medical.sti === '', 'Sexually transmitted infection', mecRows.sti);

  ask(cardio.hypertension === '', 'Hypertension', mecRows.hypertensionControlled, ...second);
  ask(
    cardio.systolicBP === null || cardio.diastolicBP === null,
    'Blood pressure',
    mecRows.bloodPressure160,
    ...second
  );
  ask(
    cardio.ischaemicHeartDisease === '',
    'Ischaemic heart disease',
    mecRows.ischaemicHeartDisease
  );
  ask(cardio.strokeHistory === '', 'Stroke or TIA', mecRows.stroke);
  ask(cardio.valvularHeartDisease === '', 'Valvular heart disease', mecRows.valvularComplicated);
  ask(
    cardio.valvularHeartDisease === 'yes' && cardio.valvularComplications === '',
    'Valvular disease complications',
    mecRows.valvularComplicated
  );
  ask(cardio.hyperlipidaemia === '', 'High cholesterol', mecRows.lipids, ...second);
  ask(
    cardio.familyHistoryVTE === '',
    'Family history of venous thromboembolism',
    mecRows.familyThromboembolism
  );

  ask(
    clots.previousDVT === '' && clots.previousPE !== 'yes',
    'Previous deep vein thrombosis',
    mecRows.thromboembolism
  );
  ask(
    clots.previousPE === '' && clots.previousDVT !== 'yes',
    'Previous pulmonary embolism',
    mecRows.thromboembolism
  );
  ask(clots.knownThrombophilia === '', 'Thrombophilia', mecRows.thrombophilia);
  ask(
    clots.immobilityRisk === '',
    'Prolonged immobility',
    clots.recentMajorSurgery === 'no' ? mecRows.immobility : mecRows.surgeryImmobile
  );
  ask(
    clots.recentMajorSurgery === '',
    'Recent major surgery',
    clots.immobilityRisk === 'no' ? mecRows.surgery : mecRows.surgeryImmobile
  );

  ask(lifestyle.smoking === '' && !smoker, 'Smoking', mecRows.heavySmoker35, ...second);
  ask(
    smoker && isOver35(data) !== false && lifestyle.cigarettesPerDay === null,
    'Cigarettes per day',
    mecRows.heavySmoker35
  );

  const weeks = preferences.postpartumWeeks;
  ask(
    preferences.breastfeeding === '' && (weeks === null || weeks < 26),
    'Breastfeeding',
    weeks !== null && weeks >= 6
      ? mecRows.breastfeedingUnder6Months
      : mecRows.breastfeedingUnder6Weeks
  );
  ask(
    preferences.breastfeeding === 'yes' && weeks === null,
    'Weeks since giving birth',
    mecRows.breastfeedingUnder6Weeks,
    mecRows.postpartumIntrauterine
  );
  return open;
}

/** The category that a row gives a method. */
export function categoryFor(row: MECRow, method: Method): MECCategory {
  return row.categories[columns.indexOf(method)];
}

import type { AssessmentData } from './types.js';
import { ckdStageLabel, diabetesLabel, ethnicityLabel, sexLabel, smokingLabel } from './utils.js';

// The inputs of QRISK3. This form records them and does not calculate a result:
// it holds no QRISK3 coefficients. `front-end-with-html/js/rules.js` holds the
// same list.

export interface Qrisk3Input {
  id: string;
  factor: string;
  /** Can be left out of the QRISK3 calculator. */
  optional?: boolean;
  /** Asked only of men. */
  menOnly?: boolean;
  /** The recorded value in words, or '' when it is unanswered. */
  read: (data: AssessmentData) => string;
}

/** A number in words, or '' when it is unanswered. */
function measured(value: number | null, unit = ''): string {
  return value === null ? '' : `${value}${unit}`;
}

function yesNo(value: string): string {
  if (value === 'yes') return 'Yes';
  return value === 'no' ? 'No' : '';
}

/**
 * The inputs QRISK3 uses, in the order the report lists them. `read` gives the
 * recorded value in words, or '' when it is unanswered. `optional` inputs can be
 * left out of the QRISK3 calculator.
 */
export const QRISK3_INPUTS: Qrisk3Input[] = [
  {
    id: 'Q-AGE',
    factor: 'Age',
    read: (d) => measured(d.identification.age, ' years')
  },
  { id: 'Q-SEX', factor: 'Sex', read: (d) => sexLabel(d.identification.sex) },
  {
    id: 'Q-ETHNICITY',
    factor: 'Ethnicity',
    read: (d) => ethnicityLabel(d.identification.ethnicity)
  },
  {
    id: 'Q-TOWNSEND',
    factor: 'Townsend deprivation score',
    optional: true,
    read: (d) => measured(d.identification.townsendScore)
  },
  {
    id: 'Q-SMOKING',
    factor: 'Smoking status',
    read: (d) => smokingLabel(d.lifestyle.smokingStatus)
  },
  {
    id: 'Q-BMI',
    factor: 'Body mass index',
    read: (d) => measured(d.lifestyle.bodyMassIndex, ' kg/m²')
  },
  {
    id: 'Q-DIABETES',
    factor: 'Diabetes status',
    read: (d) => diabetesLabel(d.cardiometabolic.diabetesStatus)
  },
  {
    id: 'Q-CHOL',
    factor: 'Cholesterol : HDL ratio',
    read: (d) => measured(d.cardiometabolic.cholesterolHdlRatio)
  },
  {
    id: 'Q-SBP',
    factor: 'Systolic blood pressure',
    read: (d) => measured(d.cardiometabolic.systolicBloodPressure, ' mmHg')
  },
  {
    id: 'Q-SBP-SD',
    factor: 'Systolic blood pressure variability (SD)',
    optional: true,
    read: (d) => measured(d.cardiometabolic.systolicBloodPressureSd, ' mmHg')
  },
  {
    id: 'Q-BP-TREAT',
    factor: 'On blood pressure treatment',
    read: (d) => yesNo(d.cardiometabolic.onBloodPressureTreatment)
  },
  {
    id: 'Q-FH-CHD',
    factor: 'Family history of coronary heart disease under 60',
    read: (d) => yesNo(d.comorbidities.familyHistoryChd)
  },
  {
    id: 'Q-AF',
    factor: 'Atrial fibrillation',
    read: (d) => yesNo(d.comorbidities.atrialFibrillation)
  },
  {
    id: 'Q-CKD',
    factor: 'Chronic kidney disease',
    read: (d) => ckdStageLabel(d.comorbidities.chronicKidneyDiseaseStage)
  },
  { id: 'Q-MIGRAINE', factor: 'Migraine', read: (d) => yesNo(d.comorbidities.migraine) },
  {
    id: 'Q-RA',
    factor: 'Rheumatoid arthritis',
    read: (d) => yesNo(d.comorbidities.rheumatoidArthritis)
  },
  {
    id: 'Q-SLE',
    factor: 'Systemic lupus erythematosus',
    read: (d) => yesNo(d.comorbidities.systemicLupusErythematosus)
  },
  {
    id: 'Q-SMI',
    factor: 'Severe mental illness',
    read: (d) => yesNo(d.comorbidities.severeMentalIllness)
  },
  {
    id: 'Q-ED',
    factor: 'Erectile dysfunction',
    menOnly: true,
    read: (d) => yesNo(d.comorbidities.erectileDysfunction)
  },
  {
    id: 'Q-ANTIPSYCH',
    factor: 'Atypical antipsychotics',
    read: (d) => yesNo(d.medication.onAtypicalAntipsychotics)
  },
  {
    id: 'Q-STEROID',
    factor: 'Regular corticosteroids',
    read: (d) => yesNo(d.medication.onCorticosteroids)
  }
];

import type { AssessmentData, InputStatus } from './types';
import { calculateBMI, calculateTcHdlRatio } from './utils';

// Which QRISK3 inputs are recorded. This form does not calculate a QRISK3 result:
// the published algorithm is licensed software, and a substitute formula would give
// a number that is not a QRISK3 risk. `front-end-with-html/js/qrisk3-inputs.js`
// holds the same list.

export const QRISK3_URL = 'https://qrisk.org';
export const RESULT_TEXT = 'Not calculated by this form';

/** The QRISK3 inputs that are unanswered. Townsend score and SBP SD are optional. */
export function missingQrisk3Items(data: AssessmentData): string[] {
  const { demographicsEthnicity, bloodPressure, cholesterol, bodyMeasurements } = data;
  const conditions = data.medicalConditions;
  const ratio =
    cholesterol.totalHDLRatio ??
    calculateTcHdlRatio(cholesterol.totalCholesterol, cholesterol.hdlCholesterol);
  const bmi =
    bodyMeasurements.bmi ?? calculateBMI(bodyMeasurements.heightCm, bodyMeasurements.weightKg);

  const items: [string, string | number | null][] = [
    ['age', demographicsEthnicity.age],
    ['sex', demographicsEthnicity.sex],
    ['ethnicity', demographicsEthnicity.ethnicity],
    ['systolic blood pressure', bloodPressure.systolicBP],
    ['blood pressure treatment', bloodPressure.onBPTreatment],
    ['total cholesterol : HDL ratio', ratio],
    ['diabetes', conditions.hasDiabetes],
    ['atrial fibrillation', conditions.hasAtrialFibrillation],
    ['rheumatoid arthritis', conditions.hasRheumatoidArthritis],
    ['chronic kidney disease', conditions.hasChronicKidneyDisease],
    ['migraine', conditions.hasMigraine],
    ['severe mental illness', conditions.hasSevereMentalIllness],
    ['atypical antipsychotics', conditions.onAtypicalAntipsychotic],
    ['corticosteroids', conditions.onCorticosteroids],
    ['family history of cardiovascular disease under 60', data.familyHistory.familyCVDUnder60],
    ['smoking status', data.smokingAlcohol.smokingStatus],
    ['height and weight', bmi]
  ];
  if (demographicsEthnicity.sex === 'male') {
    items.push(['erectile dysfunction', conditions.hasErectileDysfunction]);
  }
  return items.filter(([, value]) => value === null || value === '').map(([name]) => name);
}

/** QRISK3 covers ages 25 to 84. An unanswered age is missing, not outside. */
export function ageOutsideQrisk3(data: AssessmentData): boolean {
  const { age } = data.demographicsEthnicity;
  return age !== null && (age < 25 || age > 84);
}

export function inputStatusLabel(status: InputStatus | string): string {
  switch (status) {
    case 'not-eligible':
      return 'QRISK3 not valid';
    case 'complete':
      return 'Inputs complete';
    default:
      return 'Incomplete';
  }
}

/** What to do in place of a result, for the report. */
export function nextStepText(risk: { inputStatus: InputStatus; missingItems: string[] }): string {
  if (risk.inputStatus === 'not-eligible') {
    return 'QRISK3 is not valid outside ages 25 to 84. Do not use a QRISK3 result for this patient; assess individually.';
  }
  const calculator = `use the QRISK3 calculator at ${QRISK3_URL}. It also asks about cardiovascular disease and systemic lupus erythematosus, which this form does not record.`;
  return risk.inputStatus === 'complete'
    ? `The QRISK3 inputs on this form are recorded. For the 10-year risk, ${calculator}`
    : `Still needed: ${risk.missingItems.join(', ')}. For the 10-year risk, record these and ${calculator}`;
}

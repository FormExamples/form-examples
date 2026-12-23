import { estimatePreventRisk } from './prevent-equations.js';
import { hba1cToPercent, isSmoker } from './types.js';

// PREVENT additional-flag detection. Mirrors src/lib/engine/flagged-issues.ts
// in the SvelteKit form. These are clinician-facing alerts.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').AdditionalFlag} AdditionalFlag
 */

/**
 * @param {AssessmentData} data
 * @param {ReturnType<typeof estimatePreventRisk>} risk
 * @returns {AdditionalFlag[]}
 */
function detectAdditionalFlags(data, risk = estimatePreventRisk(data)) {
  /** @type {AdditionalFlag[]} */
  const flags = [];

  // FLAG-CVD-001: Known CVD (calculator not intended for secondary prevention)
  if (data.medicalHistory.hasKnownCvd === 'yes') {
    flags.push({
      id: 'FLAG-CVD-001',
      category: 'Eligibility',
      message: 'Patient has known CVD - PREVENT is for primary prevention only',
      priority: 'high'
    });
  }

  // FLAG-AGE-001: Age outside 30-79 range
  if (data.demographics.age !== null && data.demographics.age !== undefined) {
    if (data.demographics.age < 30 || data.demographics.age > 79) {
      flags.push({
        id: 'FLAG-AGE-001',
        category: 'Eligibility',
        message: 'Age outside validated range (30-79 years)',
        priority: 'high'
      });
    }
  }

  // FLAG-BP-001: Systolic >= 180 (urgent)
  if (data.bloodPressure.systolicBp !== null && data.bloodPressure.systolicBp >= 180.0) {
    flags.push({
      id: 'FLAG-BP-001',
      category: 'Blood Pressure',
      message: 'Systolic BP >= 180 mmHg - urgent evaluation needed',
      priority: 'high'
    });
  }

  // FLAG-BP-002: Diastolic >= 120 (emergency)
  if (data.bloodPressure.diastolicBp !== null && data.bloodPressure.diastolicBp >= 120.0) {
    flags.push({
      id: 'FLAG-BP-002',
      category: 'Blood Pressure',
      message: 'Diastolic BP >= 120 mmHg - hypertensive emergency',
      priority: 'high'
    });
  }

  // FLAG-CHOL-001: TC >= 300 (severe)
  if (
    data.cholesterolLipids.totalCholesterol !== null &&
    data.cholesterolLipids.totalCholesterol >= 300.0
  ) {
    flags.push({
      id: 'FLAG-CHOL-001',
      category: 'Cholesterol',
      message: 'Total cholesterol >= 300 mg/dL - severe hypercholesterolemia',
      priority: 'high'
    });
  }

  // FLAG-CHOL-002: HDL < 30 (critically low)
  if (
    data.cholesterolLipids.hdlCholesterol !== null &&
    data.cholesterolLipids.hdlCholesterol < 30.0
  ) {
    flags.push({
      id: 'FLAG-CHOL-002',
      category: 'Cholesterol',
      message: 'HDL cholesterol < 30 mg/dL - critically low',
      priority: 'high'
    });
  }

  // FLAG-DM-001: Uncontrolled diabetes (HbA1c >= 9%)
  const hba1c = hba1cToPercent(data.metabolicHealth.hba1cValue, data.metabolicHealth.hba1cUnit);
  if (hba1c !== null && hba1c >= 9.0) {
    flags.push({
      id: 'FLAG-DM-001',
      category: 'Diabetes',
      message: 'HbA1c >= 9% - uncontrolled diabetes, review management',
      priority: 'high'
    });
  }

  // FLAG-RENAL-001: eGFR < 15 (kidney failure)
  if (data.renalFunction.egfr !== null && data.renalFunction.egfr < 15.0) {
    flags.push({
      id: 'FLAG-RENAL-001',
      category: 'Renal Function',
      message: 'eGFR < 15 mL/min - kidney failure, nephrology referral needed',
      priority: 'high'
    });
  }

  // FLAG-RENAL-002: Severe albuminuria (uACR > 300)
  if (data.renalFunction.urineAcr !== null && data.renalFunction.urineAcr > 300.0) {
    flags.push({
      id: 'FLAG-RENAL-002',
      category: 'Renal Function',
      message: 'uACR > 300 mg/g - severe albuminuria',
      priority: 'high'
    });
  }

  // FLAG-SMOKE-001: Heavy smoker (>= 20/day)
  if (data.smokingHistory.cigarettesPerDay !== null && data.smokingHistory.cigarettesPerDay >= 20) {
    flags.push({
      id: 'FLAG-SMOKE-001',
      category: 'Smoking',
      message: 'Heavy smoker (>= 20 cigarettes/day) - intensive cessation support recommended',
      priority: 'medium'
    });
  }

  // FLAG-BMI-001: BMI >= 40 (morbid obesity)
  if (data.metabolicHealth.bmi !== null && data.metabolicHealth.bmi >= 40.0) {
    flags.push({
      id: 'FLAG-BMI-001',
      category: 'BMI',
      message: 'BMI >= 40 - morbid obesity, weight management referral recommended',
      priority: 'medium'
    });
  }

  // FLAG-MED-001: Intermediate/high risk but no statin
  if (
    (risk.riskCategory === 'intermediate' || risk.riskCategory === 'high') &&
    data.cholesterolLipids.onStatin === 'no'
  ) {
    flags.push({
      id: 'FLAG-MED-001',
      category: 'Medications',
      message: 'Intermediate/high CVD risk but not on statin therapy',
      priority: 'medium'
    });
  }

  // FLAG-MED-002: Diabetes but no diabetes medication
  if (
    data.metabolicHealth.hasDiabetes === 'yes' &&
    data.currentMedications.onDiabetesMedication !== 'yes'
  ) {
    flags.push({
      id: 'FLAG-MED-002',
      category: 'Medications',
      message: 'Diabetes present but no diabetes medication reported',
      priority: 'medium'
    });
  }

  // FLAG-COMBO-001: Smoking + diabetes + hypertension combination
  if (
    isSmoker(data.smokingHistory.smokingStatus) &&
    data.metabolicHealth.hasDiabetes === 'yes' &&
    data.bloodPressure.systolicBp !== null &&
    data.bloodPressure.systolicBp >= 140.0
  ) {
    flags.push({
      id: 'FLAG-COMBO-001',
      category: 'Combination Risk',
      message: 'Smoking + diabetes + hypertension - very high-risk combination',
      priority: 'high'
    });
  }

  // FLAG-RANGE-001: The equations do not apply, so there is no result
  if (risk.notApplicable.length > 0) {
    flags.push({
      id: 'FLAG-RANGE-001',
      category: 'Eligibility',
      message: `No PREVENT result: the equations do not cover ${risk.notApplicable.join(', ')}`,
      priority: 'high'
    });
  }

  // FLAG-INCOMPLETE-001: Inputs the equations still need
  if (risk.missingItems.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete',
      message: risk.provisional
        ? `No percentages yet, but the answers so far already reach this risk category. Still needed: ${risk.missingItems.join(', ')}`
        : `PREVENT risk not calculated. Still needed: ${risk.missingItems.join(', ')}`,
      priority: 'medium'
    });
  }

  // FLAG-INCOMPLETE-002: Heart failure needs BMI, which total CVD and ASCVD do not
  if (risk.tenYearRiskPercent !== null && risk.tenYearHeartFailurePercent === null) {
    flags.push({
      id: 'FLAG-INCOMPLETE-002',
      category: 'Incomplete',
      message: 'Heart failure risk not calculated: it needs a BMI from 18.5 to 39.9',
      priority: 'low'
    });
  }

  // FLAG-MODEL-001: Only the base equations are built
  if (data.reviewCalculate.modelType === 'full') {
    flags.push({
      id: 'FLAG-MODEL-001',
      category: 'Method',
      message:
        'Full model selected, but this form calculates the base model only: HbA1c and uACR do not change the result',
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  flags.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
  });

  return flags;
}

export { detectAdditionalFlags };

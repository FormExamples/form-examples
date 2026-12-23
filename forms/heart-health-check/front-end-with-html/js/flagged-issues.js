import { ageOutsideQrisk3, missingQrisk3Items } from './qrisk3-inputs.js';
import { calculateBMI, calculateTcHdlRatio } from './types.js';

// 12 additional clinical safety flags that are independent of the HHC
// findings. None gives statin advice. Mirrors `src/lib/engine/flagged-issues.ts` from the SvelteKit
// reference. Each flag has a stable ID, a category, a human-readable
// message, and a priority (high | medium | low). Flags are sorted by
// priority before return so the most critical appear first.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').AdditionalFlag} AdditionalFlag
 */

/**
 * Detect all "additional" (non-rule) clinical flags raised by the supplied
 * assessment data and return them sorted by priority.
 *
 * @param {AssessmentData} data
 * @returns {AdditionalFlag[]}
 */
function detectAdditionalFlags(data) {
  /** @type {AdditionalFlag[]} */
  const flags = [];

  // FLAG-AGE-001: Age outside the range QRISK3 covers
  if (ageOutsideQrisk3(data)) {
    flags.push({
      id: 'FLAG-AGE-001',
      category: 'Eligibility',
      message: 'Age outside 25-84 - QRISK3 is not valid for this patient',
      priority: 'high'
    });
  }

  // FLAG-INCOMPLETE-001: Unanswered inputs, for a patient QRISK3 may cover
  const missing = missingQrisk3Items(data);
  if (!ageOutsideQrisk3(data) && missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete',
      message: `Still needed for QRISK3: ${missing.join(', ')}`,
      priority: 'medium'
    });
  }

  // FLAG-BP-001: Systolic >= 180
  if (data.bloodPressure.systolicBP != null && data.bloodPressure.systolicBP >= 180) {
    flags.push({
      id: 'FLAG-BP-001',
      category: 'Blood Pressure',
      message: 'Systolic BP 180+ mmHg - urgent hypertension management required',
      priority: 'high'
    });
  }

  // FLAG-BP-002: Diastolic >= 120
  if (data.bloodPressure.diastolicBP != null && data.bloodPressure.diastolicBP >= 120) {
    flags.push({
      id: 'FLAG-BP-002',
      category: 'Blood Pressure',
      message: 'Diastolic BP 120+ mmHg - hypertensive emergency',
      priority: 'high'
    });
  }

  // FLAG-CHOL-001: TC/HDL ratio >= 8
  const ratio = data.cholesterol.totalHDLRatio
    ?? calculateTcHdlRatio(data.cholesterol.totalCholesterol, data.cholesterol.hdlCholesterol);
  if (ratio != null && ratio >= 8) {
    flags.push({
      id: 'FLAG-CHOL-001',
      category: 'Cholesterol',
      message: 'TC/HDL ratio 8+ - severe dyslipidaemia requiring urgent review',
      priority: 'high'
    });
  }

  // FLAG-DM-001: Diabetes with no lipid-lowering medicine
  if (
    (data.medicalConditions.hasDiabetes === 'type1' || data.medicalConditions.hasDiabetes === 'type2') &&
    data.cholesterol.onStatin === 'no'
  ) {
    flags.push({
      id: 'FLAG-DM-001',
      category: 'Diabetes',
      message: 'Diabetes with no lipid-lowering medicine recorded - review lipid management',
      priority: 'medium'
    });
  }

  // FLAG-CKD-001: CKD with diabetes
  if (
    data.medicalConditions.hasChronicKidneyDisease === 'yes' &&
    (data.medicalConditions.hasDiabetes === 'type1' || data.medicalConditions.hasDiabetes === 'type2')
  ) {
    flags.push({
      id: 'FLAG-CKD-001',
      category: 'Renal',
      message: 'CKD combined with diabetes - high cardiovascular risk, specialist review',
      priority: 'high'
    });
  }

  // FLAG-SMOKE-001: Heavy smoker (20+ cigarettes/day)
  if (data.smokingAlcohol.cigarettesPerDay != null && data.smokingAlcohol.cigarettesPerDay >= 20) {
    flags.push({
      id: 'FLAG-SMOKE-001',
      category: 'Smoking',
      message: 'Heavy smoker (20+ cigarettes/day) - intensive cessation support recommended',
      priority: 'high'
    });
  }

  // FLAG-AF-001: Atrial fibrillation present
  if (data.medicalConditions.hasAtrialFibrillation === 'yes') {
    flags.push({
      id: 'FLAG-AF-001',
      category: 'Cardiac',
      message: 'Atrial fibrillation present - ensure anticoagulation status is reviewed',
      priority: 'medium'
    });
  }

  // FLAG-BMI-001: BMI >= 40 (morbid obesity)
  const bmi = data.bodyMeasurements.bmi
    ?? calculateBMI(data.bodyMeasurements.heightCm, data.bodyMeasurements.weightKg);
  if (bmi != null && bmi >= 40) {
    flags.push({
      id: 'FLAG-BMI-001',
      category: 'Body Composition',
      message: 'BMI 40+ (morbid obesity) - weight management and bariatric referral',
      priority: 'high'
    });
  }

  // FLAG-AUDIT-001: AUDIT score >= 16
  if (data.reviewCalculate.auditScore != null && data.reviewCalculate.auditScore >= 16) {
    flags.push({
      id: 'FLAG-AUDIT-001',
      category: 'Alcohol',
      message: 'AUDIT score 16+ - harmful/dependent drinking, specialist referral',
      priority: 'high'
    });
  }

  // FLAG-INACT-001: Sedentary (< 30 min/week)
  if (
    data.physicalActivityDiet.physicalActivityMinutesPerWeek != null &&
    data.physicalActivityDiet.physicalActivityMinutesPerWeek < 30
  ) {
    flags.push({
      id: 'FLAG-INACT-001',
      category: 'Physical Activity',
      message: 'Sedentary lifestyle (under 30 min/week) - physical activity counselling',
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3));

  return flags;
}

export { detectAdditionalFlags };

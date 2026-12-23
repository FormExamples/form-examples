// Plain-JavaScript / JSDoc type definitions and helpers mirroring the
// SvelteKit `src/lib/engine/types.ts` + `utils.ts` data model for the
// Predicting Risk of Cardiovascular Disease Events (PREVENT) form.
//
// This file builds and exports the canonical empty AssessmentData shape used
// by the wizard, so that newly-added fields automatically default correctly
// when older saved state is rehydrated from localStorage.

/**
 * @typedef {Object} PatientInformation
 * @property {string} fullName
 * @property {string} dateOfBirth
 * @property {string} nhsNumber
 * @property {string} address
 * @property {string} telephone
 * @property {string} email
 * @property {string} gpName
 * @property {string} gpPractice
 */

/**
 * @typedef {Object} Demographics
 * @property {number | null} age
 * @property {string} sex
 * @property {string} ethnicity
 * @property {number | null} heightCm
 * @property {number | null} weightKg
 * @property {string} zipCode
 */

/**
 * @typedef {Object} BloodPressure
 * @property {number | null} systolicBp
 * @property {number | null} diastolicBp
 * @property {string} onAntihypertensive
 * @property {number | null} numberOfBpMedications
 * @property {string} bpAtTarget
 */

/**
 * @typedef {Object} CholesterolLipids
 * @property {number | null} totalCholesterol
 * @property {number | null} hdlCholesterol
 * @property {number | null} ldlCholesterol
 * @property {number | null} triglycerides
 * @property {number | null} nonHdlCholesterol
 * @property {string} onStatin
 * @property {string} statinName
 */

/**
 * @typedef {Object} MetabolicHealth
 * @property {string} hasDiabetes
 * @property {string} diabetesType
 * @property {number | null} hba1cValue
 * @property {string} hba1cUnit
 * @property {number | null} fastingGlucose
 * @property {number | null} bmi
 * @property {number | null} waistCircumferenceCm
 */

/**
 * @typedef {Object} RenalFunction
 * @property {number | null} egfr
 * @property {number | null} creatinine
 * @property {number | null} urineAcr
 * @property {string} ckdStage
 */

/**
 * @typedef {Object} SmokingHistory
 * @property {string} smokingStatus
 * @property {number | null} cigarettesPerDay
 * @property {number | null} yearsSmoked
 * @property {number | null} yearsSinceQuit
 */

/**
 * @typedef {Object} MedicalHistory
 * @property {string} hasKnownCvd
 * @property {string} previousMi
 * @property {string} previousStroke
 * @property {string} heartFailure
 * @property {string} atrialFibrillation
 * @property {string} peripheralArterialDisease
 * @property {string} familyCvdHistory
 * @property {string} familyCvdDetails
 */

/**
 * @typedef {Object} CurrentMedications
 * @property {string} onAntihypertensiveDetail
 * @property {string} onStatinDetail
 * @property {string} onAspirin
 * @property {string} onAnticoagulant
 * @property {string} onDiabetesMedication
 * @property {string} otherMedications
 */

/**
 * @typedef {Object} ReviewCalculate
 * @property {string} modelType
 * @property {string} clinicianName
 * @property {string} reviewDate
 * @property {string} clinicalNotes
 */

/**
 * @typedef {Object} AssessmentData
 * @property {PatientInformation} patientInformation
 * @property {Demographics} demographics
 * @property {BloodPressure} bloodPressure
 * @property {CholesterolLipids} cholesterolLipids
 * @property {MetabolicHealth} metabolicHealth
 * @property {RenalFunction} renalFunction
 * @property {SmokingHistory} smokingHistory
 * @property {MedicalHistory} medicalHistory
 * @property {CurrentMedications} currentMedications
 * @property {ReviewCalculate} reviewCalculate
 */

/**
 * @typedef {Object} FiredRule
 * @property {string} id
 * @property {string} category
 * @property {string} description
 * @property {string} riskLevel
 */

/**
 * @typedef {Object} AdditionalFlag
 * @property {string} id
 * @property {string} category
 * @property {string} message
 * @property {string} priority
 */

/**
 * @typedef {Object} GradingResult
 * @property {string} riskCategory
 * @property {boolean} provisional
 * @property {number | null} tenYearRiskPercent
 * @property {number | null} tenYearAscvdPercent
 * @property {number | null} tenYearHeartFailurePercent
 * @property {number | null} thirtyYearRiskPercent
 * @property {number | null} thirtyYearAscvdPercent
 * @property {number | null} thirtyYearHeartFailurePercent
 * @property {string[]} missingItems
 * @property {string[]} notApplicable
 * @property {FiredRule[]} firedRules
 * @property {AdditionalFlag[]} additionalFlags
 * @property {string} timestamp
 */

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric fields default to `null`.
 * @returns {AssessmentData}
 */
function emptyAssessment() {
  return {
    patientInformation: {
      fullName: '',
      dateOfBirth: '',
      nhsNumber: '',
      address: '',
      telephone: '',
      email: '',
      gpName: '',
      gpPractice: ''
    },
    demographics: {
      age: null,
      sex: '',
      ethnicity: '',
      heightCm: null,
      weightKg: null,
      zipCode: ''
    },
    bloodPressure: {
      systolicBp: null,
      diastolicBp: null,
      onAntihypertensive: '',
      numberOfBpMedications: null,
      bpAtTarget: ''
    },
    cholesterolLipids: {
      totalCholesterol: null,
      hdlCholesterol: null,
      ldlCholesterol: null,
      triglycerides: null,
      nonHdlCholesterol: null,
      onStatin: '',
      statinName: ''
    },
    metabolicHealth: {
      hasDiabetes: '',
      diabetesType: '',
      hba1cValue: null,
      hba1cUnit: '',
      fastingGlucose: null,
      bmi: null,
      waistCircumferenceCm: null
    },
    renalFunction: {
      egfr: null,
      creatinine: null,
      urineAcr: null,
      ckdStage: ''
    },
    smokingHistory: {
      smokingStatus: '',
      cigarettesPerDay: null,
      yearsSmoked: null,
      yearsSinceQuit: null
    },
    medicalHistory: {
      hasKnownCvd: '',
      previousMi: '',
      previousStroke: '',
      heartFailure: '',
      atrialFibrillation: '',
      peripheralArterialDisease: '',
      familyCvdHistory: '',
      familyCvdDetails: ''
    },
    currentMedications: {
      onAntihypertensiveDetail: '',
      onStatinDetail: '',
      onAspirin: '',
      onAnticoagulant: '',
      onDiabetesMedication: '',
      otherMedications: ''
    },
    reviewCalculate: {
      modelType: '',
      clinicianName: '',
      reviewDate: '',
      clinicalNotes: ''
    }
  };
}

/** Calculate BMI from height (cm) and weight (kg). Returns null if invalid. */
function calculateBmi(heightCm, weightKg) {
  if (heightCm === null || heightCm === undefined ||
      weightKg === null || weightKg === undefined ||
      heightCm <= 0) {
    return null;
  }
  const heightM = heightCm / 100.0;
  return Math.round((weightKg / (heightM * heightM)) * 10.0) / 10.0;
}

/** Determine if the patient is a current smoker based on smoking status string. */
function isSmoker(status) {
  const lower = String(status || '').toLowerCase();
  return lower === 'current' || lower === 'yes' || lower === 'currentsmoker';
}

/**
 * Convert HbA1c from mmol/mol to percent if needed.
 * If unit is "mmolMol", converts using IFCC formula: % = (mmol/mol / 10.929) + 2.15
 * Otherwise returns value as-is (assumed to be in %).
 */
function hba1cToPercent(value, unit) {
  if (value === null || value === undefined) return null;
  if (unit === 'mmolMol' || unit === 'mmol/mol') {
    return value / 10.929 + 2.15;
  }
  return value;
}

/** Returns a human-readable label for a risk category. */
function riskCategoryLabel(level, provisional = false) {
  if (provisional) return `At least ${riskCategoryLabel(level)} (provisional)`;
  switch (level) {
    case 'low': return 'Low Risk';
    case 'borderline': return 'Borderline Risk';
    case 'intermediate': return 'Intermediate Risk';
    case 'high': return 'High Risk';
    default: return 'Incomplete';
  }
}

/** The category of an estimate as the report shows it. */
function riskCategoryText(risk) {
  if (risk.notApplicable.length > 0) return 'Not calculated';
  return riskCategoryLabel(risk.riskCategory, risk.provisional);
}

/** A percentage as the report shows it. */
function percentText(percent) {
  return percent === null ? 'Not calculated' : `${percent.toFixed(1)}%`;
}

/** CSS class name suffix for a risk category badge. */
function riskCategoryClass(level) {
  switch (level) {
    case 'low': return 'risk-low';
    case 'borderline': return 'risk-borderline';
    case 'intermediate': return 'risk-intermediate';
    case 'high': return 'risk-high';
    default: return 'risk-draft';
  }
}

export { emptyAssessment, calculateBmi, isSmoker, hba1cToPercent, riskCategoryLabel, riskCategoryText, percentText, riskCategoryClass };

import { calculateBMI, calculateTcHdlRatio, isSmoker } from './types.js';

// 17 Heart Health Check (HHC) findings. Pure functions: each rule's
// `evaluate()` is a predicate over the recorded answers. HHC-001, HHC-006 and
// HHC-015 are retired: they needed a risk percentage or heart age. Mirrors
// `src/lib/engine/risk-rules.ts` from the SvelteKit reference.
//
//   HHC-002 to HHC-005 — high-risk findings
//   HHC-007 to HHC-014 — medium-risk findings
//   HHC-016 to HHC-020 — low-risk / positive lifestyle indicators

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

function allRules() {
  return [
    // ─── HIGH RISK ────────────────────────────────────────
    {
      id: 'HHC-002',
      category: 'Diabetes',
      description: 'Type 1 diabetes with age 40 or over',
      riskLevel: 'high',
      evaluate: (d) =>
        d.medicalConditions.hasDiabetes === 'type1' &&
        d.demographicsEthnicity.age != null && d.demographicsEthnicity.age >= 40
    },
    {
      id: 'HHC-003',
      category: 'Blood Pressure',
      description: 'Systolic BP 180 or higher (hypertensive crisis)',
      riskLevel: 'high',
      evaluate: (d) => d.bloodPressure.systolicBP != null && d.bloodPressure.systolicBP >= 180
    },
    {
      id: 'HHC-004',
      category: 'Renal',
      description: 'CKD stage 3+ combined with diabetes',
      riskLevel: 'high',
      evaluate: (d) =>
        d.medicalConditions.hasChronicKidneyDisease === 'yes' &&
        (d.medicalConditions.hasDiabetes === 'type1' || d.medicalConditions.hasDiabetes === 'type2')
    },
    {
      id: 'HHC-005',
      category: 'Multiple Factors',
      description: 'Three or more major risk factors present',
      riskLevel: 'high',
      evaluate: (d) => {
        let count = 0;
        if (d.medicalConditions.hasDiabetes === 'type1' || d.medicalConditions.hasDiabetes === 'type2') count++;
        if (isSmoker(d.smokingAlcohol.smokingStatus)) count++;
        if (d.medicalConditions.hasAtrialFibrillation === 'yes') count++;
        if (d.bloodPressure.systolicBP != null && d.bloodPressure.systolicBP >= 160) count++;
        const ratio = d.cholesterol.totalHDLRatio
          ?? calculateTcHdlRatio(d.cholesterol.totalCholesterol, d.cholesterol.hdlCholesterol);
        if (ratio != null && ratio >= 6) count++;
        return count >= 3;
      }
    },
    // ─── MEDIUM RISK ──────────────────────────────────────
    {
      id: 'HHC-007',
      category: 'Smoking',
      description: 'Current smoker (any level)',
      riskLevel: 'medium',
      evaluate: (d) => isSmoker(d.smokingAlcohol.smokingStatus)
    },
    {
      id: 'HHC-008',
      category: 'Diabetes',
      description: 'Type 2 diabetes',
      riskLevel: 'medium',
      evaluate: (d) => d.medicalConditions.hasDiabetes === 'type2'
    },
    {
      id: 'HHC-009',
      category: 'Cardiac',
      description: 'Atrial fibrillation',
      riskLevel: 'medium',
      evaluate: (d) => d.medicalConditions.hasAtrialFibrillation === 'yes'
    },
    {
      id: 'HHC-010',
      category: 'Blood Pressure',
      description: 'Systolic BP between 140 and 179',
      riskLevel: 'medium',
      evaluate: (d) =>
        d.bloodPressure.systolicBP != null && d.bloodPressure.systolicBP >= 140 && d.bloodPressure.systolicBP < 180
    },
    {
      id: 'HHC-011',
      category: 'Cholesterol',
      description: 'TC/HDL ratio 6 or higher',
      riskLevel: 'medium',
      evaluate: (d) => {
        const ratio = d.cholesterol.totalHDLRatio
          ?? calculateTcHdlRatio(d.cholesterol.totalCholesterol, d.cholesterol.hdlCholesterol);
        return ratio != null && ratio >= 6;
      }
    },
    {
      id: 'HHC-012',
      category: 'Renal',
      description: 'CKD stage 3 or higher',
      riskLevel: 'medium',
      evaluate: (d) => d.medicalConditions.hasChronicKidneyDisease === 'yes'
    },
    {
      id: 'HHC-013',
      category: 'Body Composition',
      description: 'BMI 30 or higher (obese)',
      riskLevel: 'medium',
      evaluate: (d) => {
        const bmi = d.bodyMeasurements.bmi
          ?? calculateBMI(d.bodyMeasurements.heightCm, d.bodyMeasurements.weightKg);
        return bmi != null && bmi >= 30;
      }
    },
    {
      id: 'HHC-014',
      category: 'Family History',
      description: 'First-degree relative with CVD under 60',
      riskLevel: 'medium',
      evaluate: (d) => d.familyHistory.familyCVDUnder60 === 'yes'
    },
    // ─── LOW RISK / POSITIVE INDICATORS ────────────────────
    {
      id: 'HHC-016',
      category: 'Smoking',
      description: 'Non-smoker',
      riskLevel: 'low',
      evaluate: (d) => d.smokingAlcohol.smokingStatus === 'nonSmoker'
    },
    {
      id: 'HHC-017',
      category: 'Blood Pressure',
      description: 'Normal blood pressure (below 120/80) without treatment',
      riskLevel: 'low',
      evaluate: (d) =>
        d.bloodPressure.systolicBP != null && d.bloodPressure.systolicBP < 120 &&
        d.bloodPressure.diastolicBP != null && d.bloodPressure.diastolicBP < 80 &&
        d.bloodPressure.onBPTreatment === 'no'
    },
    {
      id: 'HHC-018',
      category: 'Cholesterol',
      description: 'Optimal TC/HDL ratio (below 4)',
      riskLevel: 'low',
      evaluate: (d) => {
        const ratio = d.cholesterol.totalHDLRatio
          ?? calculateTcHdlRatio(d.cholesterol.totalCholesterol, d.cholesterol.hdlCholesterol);
        return ratio != null && ratio < 4;
      }
    },
    {
      id: 'HHC-019',
      category: 'Physical Activity',
      description: 'Physically active (150+ minutes per week moderate intensity)',
      riskLevel: 'low',
      evaluate: (d) =>
        d.physicalActivityDiet.physicalActivityMinutesPerWeek != null &&
        d.physicalActivityDiet.physicalActivityMinutesPerWeek >= 150
    },
    {
      id: 'HHC-020',
      category: 'Body Composition',
      description: 'Normal BMI (18.5 to 24.9)',
      riskLevel: 'low',
      evaluate: (d) => {
        const bmi = d.bodyMeasurements.bmi
          ?? calculateBMI(d.bodyMeasurements.heightCm, d.bodyMeasurements.weightKg);
        return bmi != null && bmi >= 18.5 && bmi < 25;
      }
    }
  ];
}

/**
 * Run all rules against the supplied data and return only those that fire.
 * @param {AssessmentData} data
 * @returns {FiredRule[]}
 */
function evaluateRules(data) {
  /** @type {FiredRule[]} */
  const fired = [];
  for (const rule of allRules()) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          riskLevel: rule.riskLevel
        });
      }
    } catch (e) {
      console.warn(`HHC rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

export { evaluateRules };

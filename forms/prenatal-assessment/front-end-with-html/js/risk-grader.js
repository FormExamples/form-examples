import { riskRules, unansweredRiskItems } from './risk-rules.js';
import { riskCategory } from './types.js';

// Pure prenatal risk grader.
//
// Mirrors `src/lib/engine/risk-grader.ts` from the SvelteKit reference.

function fire(id, firedRules) {
  const rule = riskRules.find((r) => r.id === id);
  if (!rule) return 0;
  firedRules.push({
    id: rule.id,
    category: rule.category,
    description: rule.description,
    weight: rule.weight
  });
  return rule.weight;
}

/**
 * Calculate the cumulative pregnancy risk score from patient assessment data.
 * Returns the total score, risk level, and fired rules for each risk factor
 * that applies.
 */
function calculateRisk(data) {
  const firedRules = [];
  let points = 0;

  // Obstetric history
  if (data.obstetricHistory.previousComplications.preeclampsia === 'yes') {
    points += fire('RISK-OB-001', firedRules);
  }
  if (data.obstetricHistory.previousComplications.gestationalDiabetes === 'yes') {
    points += fire('RISK-OB-002', firedRules);
  }
  if (data.obstetricHistory.previousComplications.pretermBirth === 'yes') {
    points += fire('RISK-OB-003', firedRules);
  }
  if (data.obstetricHistory.previousComplications.cesareanSection === 'yes') {
    points += fire('RISK-OB-004', firedRules);
  }

  // Medical history
  if (data.medicalHistory.hypertension === 'yes') points += fire('RISK-MED-001', firedRules);
  if (data.medicalHistory.diabetes === 'yes') points += fire('RISK-MED-002', firedRules);
  if (data.medicalHistory.autoimmune === 'yes') points += fire('RISK-MED-003', firedRules);
  if (data.medicalHistory.thyroid === 'yes') points += fire('RISK-MED-004', firedRules);

  // Pregnancy details
  if (data.pregnancyDetails.multipleGestation === 'yes') {
    points += fire('RISK-PREG-001', firedRules);
  }
  if (
    data.pregnancyDetails.placentaLocation === 'previa' ||
    data.pregnancyDetails.placentaLocation === 'low-lying'
  ) {
    points += fire('RISK-PREG-002', firedRules);
  }
  if (
    data.pregnancyDetails.conceptionMethod === 'ivf' ||
    data.pregnancyDetails.conceptionMethod === 'icsi'
  ) {
    points += fire('RISK-PREG-003', firedRules);
  }

  // Vital signs
  const sys = data.vitalSigns.bloodPressureSystolic;
  const dia = data.vitalSigns.bloodPressureDiastolic;
  if ((sys !== null && sys >= 140) || (dia !== null && dia >= 90)) {
    points += fire('RISK-VITAL-001', firedRules);
  }
  if (data.vitalSigns.bmi !== null && data.vitalSigns.bmi >= 30) {
    points += fire('RISK-VITAL-002', firedRules);
  }
  const fhr = data.vitalSigns.fetalHeartRate;
  if (fhr !== null && (fhr < 110 || fhr > 160)) {
    points += fire('RISK-VITAL-003', firedRules);
  }

  // Laboratory
  if (data.laboratoryResults.rhFactor === 'negative') {
    points += fire('RISK-LAB-001', firedRules);
  }
  if (data.laboratoryResults.hemoglobin !== null && data.laboratoryResults.hemoglobin < 11) {
    points += fire('RISK-LAB-002', firedRules);
  }
  if (data.laboratoryResults.glucose !== null && data.laboratoryResults.glucose > 7.8) {
    points += fire('RISK-LAB-003', firedRules);
  }
  if (data.laboratoryResults.gbs === 'yes') {
    points += fire('RISK-LAB-004', firedRules);
  }

  // Lifestyle
  if (data.lifestyleNutrition.smoking === 'yes') points += fire('RISK-LIFE-001', firedRules);
  if (data.lifestyleNutrition.alcohol === 'yes') points += fire('RISK-LIFE-002', firedRules);
  if (data.lifestyleNutrition.drugs === 'yes') points += fire('RISK-LIFE-003', firedRules);
  if (data.lifestyleNutrition.folicAcid === 'no') points += fire('RISK-LIFE-004', firedRules);

  // Mental health
  const eds = data.mentalHealthScreening.edinburghScore;
  if (eds !== null && eds >= 13) points += fire('RISK-MH-001', firedRules);
  if (data.mentalHealthScreening.anxietyLevel === 'severe') {
    points += fire('RISK-MH-002', firedRules);
  }
  if (data.mentalHealthScreening.domesticViolenceScreen === 'yes') {
    points += fire('RISK-MH-003', firedRules);
  }

  // Current symptoms
  if (data.currentSymptoms.bleeding === 'yes') points += fire('RISK-SX-001', firedRules);
  if (data.currentSymptoms.reducedFetalMovement === 'yes') {
    points += fire('RISK-SX-002', firedRules);
  }
  if (data.currentSymptoms.visionChanges === 'yes') points += fire('RISK-SX-003', firedRules);
  if (data.currentSymptoms.headache === 'yes') points += fire('RISK-SX-004', firedRules);

  const worst = riskCategory(points);
  const incomplete = unansweredRiskItems(data).length > 0;
  // Every rule adds points, so a partial total can only rise.
  if (incomplete && worst === 'low') {
    return { riskScore: null, riskLevel: '', provisional: false, firedRules };
  }
  const provisional = incomplete && worst !== 'very-high';
  return { riskScore: points, riskLevel: worst, provisional, firedRules };
}

export { calculateRisk };

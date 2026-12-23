import type { AdditionalFlag, AssessmentData, Score2DiabetesEstimate } from './types.js';
import { estimateScore2Diabetes } from './score2-diabetes.js';
import {
  calculateBmi,
  cardiovascularHistoryUnanswered,
  hasEstablishedCvd,
  hba1cMmolMol
} from './utils.js';

export function detectAdditionalFlags(
  data: AssessmentData,
  risk: Score2DiabetesEstimate = estimateScore2Diabetes(data)
): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  // Hypertensive crisis
  if (
    (data.bloodPressure.systolicBp != null && data.bloodPressure.systolicBp >= 180) ||
    (data.bloodPressure.diastolicBp != null && data.bloodPressure.diastolicBp >= 120)
  ) {
    flags.push({
      id: 'FLAG-BP-001',
      category: 'Blood Pressure',
      message: 'Hypertensive crisis - urgent assessment required',
      priority: 'high'
    });
  }

  // BP not at target despite treatment
  if (
    data.bloodPressure.onAntihypertensive === 'yes' &&
    data.bloodPressure.systolicBp != null &&
    data.bloodPressure.systolicBp >= 140
  ) {
    flags.push({
      id: 'FLAG-BP-002',
      category: 'Blood Pressure',
      message: 'Blood pressure not at target despite antihypertensive therapy - review medication',
      priority: 'medium'
    });
  }

  // Very high HbA1c
  const hba1c = hba1cMmolMol(data);
  if (hba1c != null && hba1c >= 86) {
    flags.push({
      id: 'FLAG-HBA1C-001',
      category: 'Glycaemic Control',
      message: 'HbA1c >= 86 mmol/mol (10%) - urgent glycaemic management review',
      priority: 'high'
    });
  }

  // SGLT2i/GLP1-RA not prescribed for CVD patient
  if (
    hasEstablishedCvd(data) &&
    data.currentMedications.sglt2Inhibitor !== 'yes' &&
    data.currentMedications.glp1Agonist !== 'yes'
  ) {
    flags.push({
      id: 'FLAG-MED-001',
      category: 'Medications',
      message:
        'Established CVD without SGLT2 inhibitor or GLP-1 agonist - consider cardioprotective therapy',
      priority: 'high'
    });
  }

  // No statin for high-risk patient
  if (hasEstablishedCvd(data) && data.lipidProfile.onStatin !== 'yes') {
    flags.push({
      id: 'FLAG-MED-002',
      category: 'Medications',
      message: 'Established CVD without statin therapy',
      priority: 'high'
    });
  }

  // No ACEi/ARB with albuminuria
  if (
    data.renalFunction.urineAcr != null &&
    data.renalFunction.urineAcr >= 3 &&
    data.currentMedications.aceInhibitorOrArb !== 'yes'
  ) {
    flags.push({
      id: 'FLAG-MED-003',
      category: 'Medications',
      message: 'Albuminuria without ACE inhibitor or ARB - consider renoprotective therapy',
      priority: 'medium'
    });
  }

  // Eye screening overdue
  if (data.complicationsScreening.retinopathyStatus === 'notScreened') {
    flags.push({
      id: 'FLAG-SCREEN-001',
      category: 'Screening',
      message: 'Retinopathy screening not completed - arrange eye screening',
      priority: 'medium'
    });
  }

  // Foot exam abnormal
  if (
    data.complicationsScreening.monofilamentTest === 'abnormal' ||
    data.complicationsScreening.footPulses === 'absent'
  ) {
    flags.push({
      id: 'FLAG-SCREEN-002',
      category: 'Screening',
      message: 'Abnormal foot examination - refer to diabetic foot team',
      priority: 'high'
    });
  }

  // Foot ulcer history
  if (data.complicationsScreening.footUlcerHistory === 'yes') {
    flags.push({
      id: 'FLAG-SCREEN-003',
      category: 'Screening',
      message: 'History of foot ulceration - high-risk foot, ensure podiatry follow-up',
      priority: 'medium'
    });
  }

  // Severe obesity
  const bmi =
    data.lifestyleFactors.bmi ??
    calculateBmi(data.patientDemographics.heightCm, data.patientDemographics.weightKg);
  if (bmi != null && bmi >= 40) {
    flags.push({
      id: 'FLAG-BMI-001',
      category: 'Lifestyle',
      message: 'Severe obesity (BMI >= 40) - consider bariatric/metabolic surgery referral',
      priority: 'medium'
    });
  }

  // Current smoker
  if (data.lifestyleFactors.smokingStatus === 'current') {
    flags.push({
      id: 'FLAG-SMOKE-001',
      category: 'Lifestyle',
      message: 'Current smoker - offer smoking cessation support',
      priority: 'medium'
    });
  }

  // eGFR <30
  if (data.renalFunction.egfr != null && data.renalFunction.egfr < 30) {
    flags.push({
      id: 'FLAG-RENAL-001',
      category: 'Renal',
      message: 'eGFR < 30 - consider nephrology referral and medication dose adjustment',
      priority: 'high'
    });
  }

  // Symptomatic CVD
  if (
    data.cardiovascularHistory.currentChestPain === 'yes' ||
    data.cardiovascularHistory.currentDyspnoea === 'yes'
  ) {
    flags.push({
      id: 'FLAG-CVD-001',
      category: 'Cardiovascular',
      message: 'Active cardiovascular symptoms reported - consider urgent cardiology assessment',
      priority: 'high'
    });
  }

  // No metformin as first-line
  if (
    data.diabetesHistory.diabetesType === 'type2' &&
    data.currentMedications.metformin !== 'yes' &&
    (data.renalFunction.egfr == null || data.renalFunction.egfr >= 30)
  ) {
    flags.push({
      id: 'FLAG-MED-004',
      category: 'Medications',
      message: 'Type 2 diabetes without metformin (eGFR adequate) - consider first-line therapy',
      priority: 'low'
    });
  }

  // The score does not apply, so there is no result
  if (risk.notApplicable.length > 0) {
    flags.push({
      id: 'FLAG-RANGE-001',
      category: 'Eligibility',
      message: `No SCORE2-Diabetes result: the score does not cover ${risk.notApplicable.join(', ')}`,
      priority: 'high'
    });
  }

  // Inputs the score still needs
  if (risk.missingItems.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete',
      message: risk.provisional
        ? `No percentage yet, but the answers so far already reach this risk category. Still needed: ${risk.missingItems.join(', ')}`
        : `SCORE2-Diabetes risk not calculated. Still needed: ${risk.missingItems.join(', ')}`,
      priority: 'medium'
    });
  }

  // The score is only for people without cardiovascular disease
  if (!hasEstablishedCvd(data) && cardiovascularHistoryUnanswered(data)) {
    flags.push({
      id: 'FLAG-CVD-002',
      category: 'Eligibility',
      message:
        'Cardiovascular history not fully answered - SCORE2-Diabetes applies only without previous cardiovascular disease, which would make the risk very high',
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  flags.sort((a, b) => {
    const order = (p: string) => (p === 'high' ? 0 : p === 'medium' ? 1 : 2);
    return order(a.priority) - order(b.priority);
  });

  return flags;
}

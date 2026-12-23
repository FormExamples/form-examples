import type { AssessmentData, AdditionalFlag } from './types';
import { openQuestions } from './mec-rules';
import { calculateAge } from './utils';

/**
 * Detects additional flags that should be highlighted for the clinician,
 * independent of MEC classification. These are safety-critical alerts.
 */
export function detectAdditionalFlags(data: AssessmentData): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  // ─── Questions UK MEC needs that are not answered (MEDIUM) ─
  const missing = openQuestions(data).map((q) => q.label);
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete assessment',
      message: `UK MEC categories not final. Not answered (${missing.length}): ${missing.join('; ')}`,
      priority: 'medium'
    });
  }

  // ─── Previous DVT/PE (HIGH) ────────────────────────────────
  if (data.thromboembolismRisk.previousDVT === 'yes') {
    flags.push({
      id: 'FLAG-DVT-001',
      category: 'Thromboembolism',
      message: `Previous DVT: ${data.thromboembolismRisk.dvtDetails || 'details not specified'} - CHC CONTRAINDICATED`,
      priority: 'high'
    });
  }

  if (data.thromboembolismRisk.previousPE === 'yes') {
    flags.push({
      id: 'FLAG-PE-001',
      category: 'Thromboembolism',
      message: `Previous PE: ${data.thromboembolismRisk.peDetails || 'details not specified'} - CHC CONTRAINDICATED`,
      priority: 'high'
    });
  }

  // ─── Known thrombophilia (HIGH) ────────────────────────────
  if (data.thromboembolismRisk.knownThrombophilia === 'yes') {
    flags.push({
      id: 'FLAG-THROMBO-001',
      category: 'Thromboembolism',
      message: `Known thrombophilia (${data.thromboembolismRisk.thrombophiliaType || 'type not specified'}) - CHC CONTRAINDICATED`,
      priority: 'high'
    });
  }

  // ─── Migraine with aura (HIGH) ─────────────────────────────
  if (data.medicalHistory.migraine !== 'no' && data.medicalHistory.migraineWithAura === 'yes') {
    flags.push({
      id: 'FLAG-MIGRAINE-001',
      category: 'Migraine',
      message: 'Migraine with aura - CHC CONTRAINDICATED (UK MEC 4)',
      priority: 'high'
    });
  }

  // ─── Ischaemic heart disease (HIGH) ────────────────────────
  if (data.cardiovascularRisk.ischaemicHeartDisease === 'yes') {
    flags.push({
      id: 'FLAG-IHD-001',
      category: 'Cardiovascular',
      message: 'Ischaemic heart disease - CHC CONTRAINDICATED',
      priority: 'high'
    });
  }

  // ─── History of stroke (HIGH) ──────────────────────────────
  if (data.cardiovascularRisk.strokeHistory === 'yes') {
    flags.push({
      id: 'FLAG-STROKE-001',
      category: 'Cardiovascular',
      message: 'History of stroke - CHC CONTRAINDICATED',
      priority: 'high'
    });
  }

  // ─── Current breast cancer (HIGH) ──────────────────────────
  if (data.medicalHistory.breastCancer === 'current') {
    flags.push({
      id: 'FLAG-BRCA-001',
      category: 'Breast Cancer',
      message: 'Current breast cancer - ALL HORMONAL METHODS CONTRAINDICATED',
      priority: 'high'
    });
  }

  // ─── Severe hypertension (HIGH) ────────────────────────────
  if (
    (data.cardiovascularRisk.systolicBP !== null && data.cardiovascularRisk.systolicBP >= 160) ||
    (data.cardiovascularRisk.diastolicBP !== null && data.cardiovascularRisk.diastolicBP >= 100)
  ) {
    flags.push({
      id: 'FLAG-BP-001',
      category: 'Cardiovascular',
      message: `Severe hypertension (${data.cardiovascularRisk.systolicBP ?? '?'}/${data.cardiovascularRisk.diastolicBP ?? '?'} mmHg) - CHC CONTRAINDICATED`,
      priority: 'high'
    });
  }

  // ─── SLE with antiphospholipid (HIGH) ──────────────────────
  if (data.medicalHistory.sle === 'yes' && data.medicalHistory.sleAntiphospholipid === 'yes') {
    flags.push({
      id: 'FLAG-SLE-001',
      category: 'SLE',
      message: 'SLE with antiphospholipid antibodies - CHC CONTRAINDICATED',
      priority: 'high'
    });
  }

  // ─── Age >= 35 heavy smoker (HIGH) ─────────────────────────
  const age = calculateAge(data.demographics.dateOfBirth);
  if (
    age !== null &&
    age >= 35 &&
    data.lifestyleAssessment.smoking === 'current' &&
    data.lifestyleAssessment.cigarettesPerDay !== null &&
    data.lifestyleAssessment.cigarettesPerDay >= 15
  ) {
    flags.push({
      id: 'FLAG-SMOKE-001',
      category: 'Smoking',
      message: `Age ${age}, heavy smoker (${data.lifestyleAssessment.cigarettesPerDay} cigs/day) - CHC CONTRAINDICATED`,
      priority: 'high'
    });
  }

  // ─── Breastfeeding < 6 weeks (HIGH) ────────────────────────
  if (
    data.contraceptivePreferences.breastfeeding === 'yes' &&
    data.contraceptivePreferences.postpartumWeeks !== null &&
    data.contraceptivePreferences.postpartumWeeks < 6
  ) {
    flags.push({
      id: 'FLAG-BF-001',
      category: 'Breastfeeding',
      message: `Breastfeeding ${data.contraceptivePreferences.postpartumWeeks} weeks postpartum - CHC CONTRAINDICATED`,
      priority: 'high'
    });
  }

  // ─── Enzyme-inducing drugs (MEDIUM) ────────────────────────
  if (data.currentMedications.enzymeInducingDrugs === 'yes') {
    flags.push({
      id: 'FLAG-ENZYME-001',
      category: 'Medications',
      message: `On enzyme-inducing drugs: ${data.currentMedications.enzymeInducingDetails || 'details not specified'} - makes CHC, the progestogen-only pill and the implant less effective`,
      priority: 'medium'
    });
  }

  // ─── Medicines that may be enzyme inducers (MEDIUM) ────────
  if (
    data.currentMedications.enzymeInducingDrugs !== 'yes' &&
    (data.currentMedications.antiepileptics === 'yes' ||
      data.currentMedications.antiretrovirals === 'yes')
  ) {
    flags.push({
      id: 'FLAG-INTERACT-001',
      category: 'Medications',
      message:
        'On antiepileptic or antiretroviral drugs - check whether any is an enzyme inducer or interacts with hormonal methods',
      priority: 'medium'
    });
  }

  // ─── Herbal remedies (MEDIUM) ──────────────────────────────
  if (data.currentMedications.herbalRemedies === 'yes') {
    flags.push({
      id: 'FLAG-HERBAL-001',
      category: 'Medications',
      message: `Herbal remedies: ${data.currentMedications.herbalDetails || 'details not specified'} - may make hormonal contraception less effective (check for St John's wort)`,
      priority: 'medium'
    });
  }

  // ─── Drug allergies (MEDIUM) ───────────────────────────────
  if (data.currentMedications.drugAllergies === 'yes') {
    flags.push({
      id: 'FLAG-ALLERGY-001',
      category: 'Allergy',
      message: `Drug allergies: ${data.currentMedications.drugAllergyDetails || 'details not specified'}`,
      priority: 'medium'
    });
  }

  // ─── Postcoital bleeding (MEDIUM) ──────────────────────────
  if (data.menstrualHistory.postcoitalBleeding === 'yes') {
    flags.push({
      id: 'FLAG-PCB-001',
      category: 'Menstrual',
      message: 'Postcoital bleeding reported - cervical screening and STI screen recommended',
      priority: 'medium'
    });
  }

  // ─── Current STI (MEDIUM) ──────────────────────────────────
  if (data.medicalHistory.sti === 'yes') {
    flags.push({
      id: 'FLAG-STI-001',
      category: 'Sexual Health',
      message: `Current/recent STI: ${data.medicalHistory.stiDetails || 'details not specified'} - consider IUD/IUS timing`,
      priority: 'medium'
    });
  }

  // ─── Pelvic inflammatory disease (MEDIUM) ──────────────────
  if (data.medicalHistory.pid === 'yes') {
    flags.push({
      id: 'FLAG-PID-001',
      category: 'Sexual Health',
      message:
        'History of PID - UK MEC 1 for every method if it has resolved. If PID is current, IUD and IUS insertion is UK MEC 4',
      priority: 'medium'
    });
  }

  // ─── BMI >= 35 (MEDIUM) ────────────────────────────────────
  if (data.demographics.bmi !== null && data.demographics.bmi >= 35) {
    flags.push({
      id: 'FLAG-BMI-001',
      category: 'BMI',
      message: `BMI ${data.demographics.bmi} - CHC is UK MEC 3`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

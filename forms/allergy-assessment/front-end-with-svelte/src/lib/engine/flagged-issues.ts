import type { AdditionalFlag, AssessmentData } from './types.js';
import { findMissingItems, listItems } from './completeness.js';

/**
 * Flags for the clinician, whatever the severity. Highest priority first.
 */
export function detectAdditionalFlags(data: AssessmentData): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  // ─── Anaphylaxis history (HIGH) ───────────────────────────
  if (data.anaphylaxisHistory.hasAnaphylaxisHistory === 'yes') {
    const count = data.anaphylaxisHistory.numberOfEpisodes;
    const episodes =
      count === null
        ? 'number of episodes not recorded'
        : `${count} episode${count !== 1 ? 's' : ''}`;
    flags.push({
      id: 'FLAG-ANAPH-001',
      category: 'Anaphylaxis',
      message: `History of anaphylaxis (${episodes}).`,
      priority: 'high'
    });
  }

  // ─── No adrenaline auto-injector when indicated (HIGH) ────
  if (
    data.anaphylaxisHistory.hasAnaphylaxisHistory === 'yes' &&
    data.anaphylaxisHistory.adrenalineAutoInjectorPrescribed === 'no'
  ) {
    flags.push({
      id: 'FLAG-ANAPH-002',
      category: 'Anaphylaxis',
      message: 'CRITICAL: anaphylaxis history but NO adrenaline auto-injector prescribed.',
      priority: 'high'
    });
  }

  // ─── Drug allergy to commonly-used drugs (HIGH) ─────────────
  const commonDrugs = [
    'cillin', // every penicillin: amoxicillin, flucloxacillin, and so on
    'amoxiclav',
    'cephalosporin',
    'cef', // cefalexin, cefuroxime, and so on
    'nsaid',
    'ibuprofen',
    'aspirin',
    'codeine',
    'morphine',
    'lidocaine',
    'latex',
    'suxamethonium',
    'propofol',
    'thiopental',
    'atracurium',
    'rocuronium'
  ];
  for (let i = 0; i < data.drugAllergies.drugAllergies.length; i++) {
    const allergy = data.drugAllergies.drugAllergies[i];
    if (allergy.allergen && commonDrugs.some((a) => allergy.allergen.toLowerCase().includes(a))) {
      flags.push({
        id: `FLAG-DRUG-${i}`,
        category: 'Drug Allergy',
        message: `Drug allergy: ${allergy.allergen} (${allergy.severity || 'severity unspecified'}) - commonly used drug.`,
        priority: 'high'
      });
    }
  }

  // ─── Anaphylaxis-severity drug allergies (HIGH) ───────────
  for (let i = 0; i < data.drugAllergies.drugAllergies.length; i++) {
    const allergy = data.drugAllergies.drugAllergies[i];
    if (allergy.severity === 'anaphylaxis') {
      flags.push({
        id: `FLAG-DRUG-ANAPH-${i}`,
        category: 'Drug Allergy',
        message: `ANAPHYLAXIS history to drug: ${allergy.allergen || '(allergen not specified)'}.`,
        priority: 'high'
      });
    }
  }

  // ─── Three or more drug allergies (MEDIUM) ──────────────────
  const drugAllergyCount = data.drugAllergies.drugAllergies.filter((a) => a.allergen).length;
  if (drugAllergyCount >= 3) {
    flags.push({
      id: 'FLAG-DRUG-MULTI-001',
      category: 'Drug Allergy',
      message: `Multiple drug allergies (${drugAllergyCount}) - consider referral to a drug allergy specialist.`,
      priority: 'medium'
    });
  }

  // ─── Beta-blocker or ACE inhibitor after anaphylaxis (HIGH) ─
  // Both can make anaphylaxis worse, and a beta-blocker can blunt adrenaline.
  const cardiacDrugs = (data.currentManagement.otherMedications || [])
    .map((m) => m.name || '')
    .filter((name) => /(lol|pril)\b/i.test(name));
  if (data.anaphylaxisHistory.hasAnaphylaxisHistory === 'yes' && cardiacDrugs.length > 0) {
    flags.push({
      id: 'FLAG-MEDS-001',
      category: 'Medication',
      message: `Anaphylaxis history while taking a beta-blocker or ACE inhibitor (${cardiacDrugs.join(', ')}) - review the medicine.`,
      priority: 'high'
    });
  }

  // ─── Latex allergy (HIGH) ───────────────────────────────────
  if (data.environmentalAllergies.latexAllergy === 'yes') {
    flags.push({
      id: 'FLAG-LATEX-001',
      category: 'Environmental',
      message: 'Latex allergy - ensure latex-free environment for all procedures.',
      priority: 'high'
    });
  }

  // ─── Multiple food allergies (MEDIUM) ───────────────────────
  const foodAllergyCount = data.foodAllergies.foodAllergies.filter((a) => a.allergen).length;
  if (foodAllergyCount >= 3) {
    flags.push({
      id: 'FLAG-FOOD-001',
      category: 'Food Allergy',
      message: `Multiple food allergies (${foodAllergyCount}) - nutritional review may be needed.`,
      priority: 'medium'
    });
  }

  // ─── Anaphylaxis-severity food allergies (HIGH) ───────────
  for (let i = 0; i < data.foodAllergies.foodAllergies.length; i++) {
    const allergy = data.foodAllergies.foodAllergies[i];
    if (allergy.severity === 'anaphylaxis') {
      flags.push({
        id: `FLAG-FOOD-ANAPH-${i}`,
        category: 'Food Allergy',
        message: `ANAPHYLAXIS history to food: ${allergy.allergen || '(allergen not specified)'}.`,
        priority: 'high'
      });
    }
  }

  // ─── No action plan (MEDIUM) ────────────────────────────────
  if (
    data.anaphylaxisHistory.hasAnaphylaxisHistory === 'yes' &&
    data.anaphylaxisHistory.actionPlanInPlace !== 'yes'
  ) {
    flags.push({
      id: 'FLAG-PLAN-001',
      category: 'Action Plan',
      message: 'Anaphylaxis history but no action plan in place.',
      priority: 'medium'
    });
  }

  if (data.impactActionPlan.emergencyActionPlanStatus === 'not-in-place') {
    flags.push({
      id: 'FLAG-PLAN-002',
      category: 'Action Plan',
      message: 'Emergency action plan is not in place.',
      priority: 'medium'
    });
  }

  if (data.impactActionPlan.emergencyActionPlanStatus === 'needs-update') {
    flags.push({
      id: 'FLAG-PLAN-003',
      category: 'Action Plan',
      message: 'Emergency action plan needs updating.',
      priority: 'medium'
    });
  }

  // ─── Asthma comorbidity (MEDIUM) ────────────────────────────
  if (data.comorbidities.asthma === 'yes') {
    flags.push({
      id: 'FLAG-ASTHMA-001',
      category: 'Comorbidity',
      message: `Asthma comorbidity (${data.comorbidities.asthmaSeverity || 'severity unspecified'}) - increased anaphylaxis risk.`,
      priority: 'medium'
    });
  }

  // ─── Food allergy with asthma (HIGH) ────────────────────────
  if (data.foodAllergies.hasFoodAllergies === 'yes' && data.comorbidities.asthma === 'yes') {
    flags.push({
      id: 'FLAG-FOOD-ASTHMA-001',
      category: 'Comorbidity',
      message:
        'Food allergy with asthma - raised risk of severe anaphylaxis; review asthma control.',
      priority: 'high'
    });
  }

  // ─── Mast cell disorder (HIGH) ──────────────────────────────
  if (data.comorbidities.mastCellDisorders === 'yes') {
    flags.push({
      id: 'FLAG-MAST-001',
      category: 'Comorbidity',
      message: 'Mast cell disorder - heightened risk of severe allergic reactions.',
      priority: 'high'
    });
  }

  // ─── Insect sting allergy (HIGH) ──
  if (
    data.environmentalAllergies.insectStingAllergy === 'yes' &&
    data.environmentalAllergies.insectStingSeverity === 'anaphylaxis'
  ) {
    flags.push({
      id: 'FLAG-INSECT-001',
      category: 'Environmental',
      message: 'ANAPHYLAXIS history to insect sting - venom immunotherapy may be indicated.',
      priority: 'high'
    });
  } else if (
    data.environmentalAllergies.insectStingAllergy === 'yes' &&
    data.environmentalAllergies.insectStingSeverity === 'severe'
  ) {
    flags.push({
      id: 'FLAG-INSECT-002',
      category: 'Environmental',
      message: 'Severe insect sting allergy - venom immunotherapy may be indicated.',
      priority: 'high'
    });
  }

  // ─── Mental health impact (MEDIUM) ──────────────────────────
  if (data.comorbidities.mentalHealthImpact === 'yes') {
    flags.push({
      id: 'FLAG-MENTAL-001',
      category: 'Quality of Life',
      message: 'Mental health impact reported - psychological support may be needed.',
      priority: 'medium'
    });
  }

  // ─── Quality of life severely impacted (MEDIUM) ─────────────
  if (
    data.impactActionPlan.qualityOfLifeScore !== null &&
    data.impactActionPlan.qualityOfLifeScore <= 3
  ) {
    flags.push({
      id: 'FLAG-QOL-001',
      category: 'Quality of Life',
      message: `Very low quality of life score (${data.impactActionPlan.qualityOfLifeScore}/10).`,
      priority: 'medium'
    });
  }

  // ─── Questions still to answer (MEDIUM) ─────────────────────
  const missing = findMissingItems(data);
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Completeness',
      message: `Not answered: ${listItems(missing)}. The severity is not final until they are.`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

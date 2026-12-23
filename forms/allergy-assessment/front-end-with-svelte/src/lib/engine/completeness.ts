import type { AllergyItem, AssessmentData } from './types.js';

// The questions that can raise the severity. "Mild" is a safe thing to say only
// when each of them has an answer: a blank answer may hide a severe allergy.

function blank(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

/** What is missing from a list of drug or food allergies. */
function missingFromList(has: string, items: AllergyItem[], kind: string): string[] {
  if (blank(has) && items.length === 0) return [`whether the patient has a ${kind} allergy`];
  if (has === 'yes' && items.length === 0) return [`which ${kind} allergies`];
  return items
    .filter((item) => blank(item.severity))
    .map((item) => `how severe the reaction to ${item.allergen || `a ${kind}`} was`);
}

/** The answers still needed before the severity is final, in form order. */
export function findMissingItems(data: AssessmentData): string[] {
  const { drugAllergies, foodAllergies, environmentalAllergies: env } = data;
  const { anaphylaxisHistory, comorbidities } = data;
  const missing = [
    ...missingFromList(drugAllergies.hasDrugAllergies, drugAllergies.drugAllergies, 'drug'),
    ...missingFromList(foodAllergies.hasFoodAllergies, foodAllergies.foodAllergies, 'food')
  ];
  if (foodAllergies.hasFoodAllergies === 'yes' && blank(foodAllergies.igeType)) {
    missing.push('type of food allergy (IgE)');
  }

  const questions: [string, string][] = [
    [env.pollenAllergy, 'pollen allergy'],
    [env.dustMiteAllergy, 'dust mite allergy'],
    [env.mouldAllergy, 'mould allergy'],
    [env.animalDanderAllergy, 'animal dander allergy'],
    [env.latexAllergy, 'latex allergy'],
    [env.insectStingAllergy, 'insect sting allergy'],
    [anaphylaxisHistory.hasAnaphylaxisHistory, 'history of anaphylaxis'],
    [comorbidities.asthma, 'asthma'],
    [comorbidities.eosinophilicOesophagitis, 'eosinophilic oesophagitis'],
    [comorbidities.mastCellDisorders, 'mast cell disorder']
  ];
  for (const [value, name] of questions) if (blank(value)) missing.push(name);

  if (env.insectStingAllergy === 'yes' && blank(env.insectStingSeverity)) {
    missing.push('how severe the reaction to the insect sting was');
  }
  if (
    anaphylaxisHistory.hasAnaphylaxisHistory === 'yes' &&
    blank(anaphylaxisHistory.adrenalineAutoInjectorPrescribed)
  ) {
    missing.push('adrenaline auto-injector prescribed');
  }
  if (comorbidities.asthma === 'yes' && blank(comorbidities.asthmaSeverity)) {
    missing.push('how severe the asthma is');
  }
  return missing;
}

/** Up to eight names, then "and N more". */
export function listItems(items: string[]): string {
  if (items.length <= 8) return items.join(', ');
  return `${items.slice(0, 8).join(', ')} and ${items.length - 8} more`;
}

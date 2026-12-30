'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Exercise multiple allergies, anaphylaxis, latex, missing emergency contact,
  // consent refusals, advance directives, heavy alcohol, regular drug use, and family genetic conditions.
  const s = structuredClone(base.state);
  s.allergies = [
    { allergen: 'Penicillin', allergyType: 'drug', severity: 'anaphylaxis', reaction: 'airway swelling' },
    { allergen: 'Latex', allergyType: 'latex', severity: 'moderate', reaction: 'rash' },
    { allergen: 'Pollen', allergyType: 'environmental', severity: 'mild', reaction: 'rhinitis' }
  ];
  s.personalInformation.emergencyContactName = '';
  s.personalInformation.emergencyContactPhone = '';
  s.consentAndPreferences.consentToTreatment = 'no';
  s.consentAndPreferences.privacyAcknowledgement = 'no';
  s.consentAndPreferences.advanceDirectives = 'yes';
  s.consentAndPreferences.advanceDirectiveDetails = 'Living will on file';
  s.socialHistory.alcoholFrequency = 'heavy';
  s.socialHistory.drugUse = 'regular';
  s.socialHistory.drugDetails = 'Daily cannabis';
  s.familyHistory.geneticConditions = 'yes';
  s.familyHistory.geneticConditionsDetails = 'BRCA1 mutation';

  const flags = engine.detectAdditionalFlags(s);
  for (const id of [
    'FLAG-ALLERGY-001',
    'FLAG-ALLERGY-ANAPH-0',
    'FLAG-ALLERGY-LATEX',
    'FLAG-CONTACT-001',
    'FLAG-CONSENT-001',
    'FLAG-CONSENT-002',
    'FLAG-DIRECTIVE-001',
    'FLAG-ALCOHOL-001',
    'FLAG-DRUGS-001',
    'FLAG-GENETIC-001'
  ]) {
    assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
  }
};

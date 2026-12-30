'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Multi-drug/food allergies, latex, beta-blocker + anaphylaxis (null episode count), mast cell, severe insect sting, plan not-in-place.
  {
    const s = clone((d) => {
      d.drugAllergies.hasDrugAllergies = 'yes';
      d.drugAllergies.drugAllergies = [
        { allergen: 'Penicillin', reaction: 'rash', severity: 'mild' },
        { allergen: 'Ibuprofen', reaction: 'hives', severity: 'mild' },
        { allergen: 'Codeine', reaction: 'nausea', severity: 'mild' }
      ];
      d.foodAllergies.hasFoodAllergies = 'yes';
      d.foodAllergies.igeType = 'ige-mediated';
      d.foodAllergies.foodAllergies = [
        { allergen: 'Peanut', reaction: 'swelling', severity: 'moderate' },
        { allergen: 'Sesame', reaction: 'hives', severity: 'mild' },
        { allergen: 'Kiwi', reaction: 'oral', severity: 'mild' }
      ];
      d.environmentalAllergies.latexAllergy = 'yes';
      d.environmentalAllergies.insectStingAllergy = 'yes';
      d.environmentalAllergies.insectStingSeverity = 'severe';
      d.anaphylaxisHistory.hasAnaphylaxisHistory = 'yes';
      d.anaphylaxisHistory.numberOfEpisodes = null;
      d.anaphylaxisHistory.adrenalineAutoInjectorPrescribed = 'yes';
      d.anaphylaxisHistory.actionPlanInPlace = 'no';
      d.currentManagement.otherMedications = [{ name: 'Propranolol 40mg' }];
      d.comorbidities.mastCellDisorders = 'yes';
      d.impactActionPlan.emergencyActionPlanStatus = 'not-in-place';
    });

    const g = engine.calculateAllergySeverity(s);
    assert.equal(g.severityLevel, 'severe');
    assert.ok(engine.calculateAllergyBurden(s) > 0);

    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-ANAPH-001',
      'FLAG-DRUG-MULTI-001',
      'FLAG-MEDS-001',
      'FLAG-LATEX-001',
      'FLAG-FOOD-001',
      'FLAG-PLAN-002',
      'FLAG-MAST-001',
      'FLAG-INSECT-002'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Action plan needs update + missing follow-up sub-questions (>8 missing items triggers listItems truncation).
  {
    const s = clone((d) => {
      d.drugAllergies.hasDrugAllergies = '';
      d.foodAllergies.hasFoodAllergies = 'yes';
      d.foodAllergies.igeType = '';
      d.environmentalAllergies.pollenAllergy = '';
      d.environmentalAllergies.dustMiteAllergy = '';
      d.environmentalAllergies.mouldAllergy = '';
      d.environmentalAllergies.animalDanderAllergy = '';
      d.environmentalAllergies.latexAllergy = '';
      d.environmentalAllergies.insectStingAllergy = 'yes';
      d.environmentalAllergies.insectStingSeverity = '';
      d.anaphylaxisHistory.hasAnaphylaxisHistory = 'yes';
      d.anaphylaxisHistory.adrenalineAutoInjectorPrescribed = '';
      d.comorbidities.asthma = 'yes';
      d.comorbidities.asthmaSeverity = '';
      d.comorbidities.eosinophilicOesophagitis = '';
      d.comorbidities.mastCellDisorders = '';
      d.impactActionPlan.emergencyActionPlanStatus = 'needs-update';
    });
    const g = engine.calculateAllergySeverity(s);
    assert.ok(g.missingItems.length > 8);
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-PLAN-003'));
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
};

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

  // Exercise melanoma, medical history, allergy, family history, UV, lesion, and biologic flags.
  {
    const s = clone((d) => {
      d.demographics.skinType = 'I';
      d.lesionCharacteristics.border = 'irregular';
      d.lesionCharacteristics.color = 'hyperpigmented';
      d.lesionCharacteristics.type = 'nodule';
      d.lesionCharacteristics.surface = 'ulcerated';
      d.medicalHistory.immunosuppression = 'yes';
      d.medicalHistory.immunosuppressionDetails = 'Renal transplant';
      d.medicalHistory.cancerHistory = 'yes';
      d.medicalHistory.cancerHistoryDetails = 'Prior BCC';
      d.allergies.latexAllergy = 'yes';
      d.allergies.drugAllergies = [{ allergen: 'Penicillin', reaction: 'Anaphylaxis', severity: 'anaphylaxis' }];
      d.familyHistory.melanoma = 'yes';
      d.familyHistory.skinCancer = 'yes';
      d.socialHistory.sunExposure = 'excessive';
      d.socialHistory.tanningHistory = 'tanning-bed';
      d.currentMedications.biologics = [{ name: 'Dupilumab', dose: '300mg', frequency: 'every 2 weeks' }];
    });
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-MELANOMA-001',
      'FLAG-MELANOMA-002',
      'FLAG-IMMUNO-001',
      'FLAG-CANCER-001',
      'FLAG-LATEX-001',
      'FLAG-ALLERGY-ANAPH-0',
      'FLAG-ALLERGY-001',
      'FLAG-FAMILY-MEL-001',
      'FLAG-FAMILY-SC-001',
      'FLAG-SUN-001',
      'FLAG-TAN-001',
      'FLAG-ULCER-001',
      'FLAG-BIOLOGIC-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }

  // Exercise dlqiCategoryClass helper when exported on HTML engine.
  if (typeof engine.dlqiCategoryClass === 'function') {
    assert.equal(engine.dlqiCategoryClass('No effect on life'), 'dlqi-no-effect');
    assert.equal(engine.dlqiCategoryClass('Small effect'), 'dlqi-small-effect');
    assert.equal(engine.dlqiCategoryClass('Moderate effect'), 'dlqi-moderate-effect');
    assert.equal(engine.dlqiCategoryClass('Very large effect'), 'dlqi-very-large-effect');
    assert.equal(engine.dlqiCategoryClass('Extremely large effect'), 'dlqi-extreme-effect');
    assert.equal(engine.dlqiCategoryClass(''), '');
  }
};

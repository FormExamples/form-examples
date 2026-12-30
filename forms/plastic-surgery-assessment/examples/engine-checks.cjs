'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

module.exports = function check(engine) {
  const low = personas[0].state;

  // ASA V, dirty wound, complexity 4, and all safety/allergy/psychological/comorbidity flags.
  {
    const d = clone(low);
    d.anaestheticRisk.asaClass = '5';
    d.anaestheticRisk.difficultAirway = 'yes';
    d.anaestheticRisk.malignantHyperthermiaRisk = 'yes';
    d.woundTissueAssessment.woundClassification = 'dirty';
    d.woundTissueAssessment.vascularSupply = 'absent';
    d.procedurePlanningConsent.procedureComplexity = '4';
    d.procedurePlanningConsent.consentFormSigned = 'no';
    d.psychologicalAssessment.bodyDysmorphicConcern = 'yes';
    d.psychologicalAssessment.realisticExpectations = 'no';
    d.medicalSurgicalHistory.bleedingDisorder = 'yes';
    d.medicalSurgicalHistory.immunosuppressed = 'yes';
    d.medicalSurgicalHistory.keloidScarring = 'yes';
    d.medicationsAllergies.onAnticoagulants = 'yes';
    d.medicationsAllergies.latexAllergy = 'yes';
    d.medicationsAllergies.allergies = [{ allergen: 'Penicillin', severity: 'anaphylaxis' }];

    const r = engine.calculatePlasticsGrade(d);
    assert.equal(r.asaClass, 5);
    assert.equal(r.woundClass, 4);
    assert.equal(r.complexityScore, 4);
    assert.equal(r.overallRisk, 'critical');
    const ids = r.additionalFlags.map((f) => f.id);
    for (const expected of [
      'FLAG-BDD-001', 'FLAG-EXPECT-001', 'FLAG-AIRWAY-001', 'FLAG-MH-001',
      'FLAG-ASA-001', 'FLAG-WOUND-001', 'FLAG-VASC-001', 'FLAG-BLEED-001',
      'FLAG-ANTICOAG-001', 'FLAG-IMMUNO-001', 'FLAG-LATEX-001',
      'FLAG-ALLERGY-ANAPH-0', 'FLAG-ALLERGY-001', 'FLAG-SCAR-001', 'FLAG-CONSENT-001'
    ]) {
      assert.ok(ids.includes(expected), `missing ${expected}`);
    }
  }

  // Clean-contaminated wound (class 2 -> moderate), contaminated wound (class 3 -> high), and complexity 2/3.
  {
    const d = clone(low);
    d.woundTissueAssessment.woundClassification = 'clean-contaminated';
    d.procedurePlanningConsent.procedureComplexity = '2';
    const r = engine.calculatePlasticsGrade(d);
    assert.equal(r.woundClass, 2);
    assert.equal(r.complexityScore, 2);
    assert.equal(r.overallRisk, 'moderate');
  }
  {
    const d = clone(low);
    d.woundTissueAssessment.woundClassification = 'contaminated';
    d.procedurePlanningConsent.procedureComplexity = '3';
    const r = engine.calculatePlasticsGrade(d);
    assert.equal(r.woundClass, 3);
    assert.equal(r.complexityScore, 3);
    assert.equal(r.overallRisk, 'high');
  }

  // Blank wound classification and procedure complexity return null derived scores.
  {
    const d = clone(low);
    d.woundTissueAssessment.woundClassification = '';
    d.procedurePlanningConsent.procedureComplexity = '';
    const r = engine.calculatePlasticsGrade(d);
    assert.equal(r.woundClass, null);
    assert.equal(r.complexityScore, null);
  }
};

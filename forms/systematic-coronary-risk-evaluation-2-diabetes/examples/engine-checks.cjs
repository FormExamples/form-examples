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

  // High-risk category (10-19.9%) + FLAG-SCREEN-001, FLAG-MED-004, FLAG-CVD-002.
  {
    const d = clone(low);
    d.patientDemographics.dateOfBirth = '1962-01-01';
    d.patientDemographics.sex = 'male';
    d.diabetesHistory.ageAtDiagnosis = 52;
    d.diabetesHistory.hba1cValue = 58;
    d.bloodPressure.systolicBp = 136;
    d.lipidProfile.totalCholesterol = 5.2;
    d.lipidProfile.hdlCholesterol = 1.1;
    d.renalFunction.egfr = 82;
    d.lifestyleFactors.smokingStatus = 'never';
    d.riskAssessmentSummary.riskRegion = 'moderate';
    d.complicationsScreening.retinopathyStatus = 'notScreened';
    d.currentMedications.metformin = 'no';
    d.cardiovascularHistory.previousMi = '';

    const r = engine.gradeAssessment(d);
    assert.equal(r.riskCategory, 'high');
    const ids = r.additionalFlags.map((f) => f.id);
    for (const expected of ['FLAG-SCREEN-001', 'FLAG-MED-004', 'FLAG-CVD-002']) {
      assert.ok(ids.includes(expected), `missing ${expected}`);
    }
  }

  // Age outside 40-79 and ageAtDiagnosis > age trigger notApplicable + FLAG-RANGE-001.
  {
    const d = clone(low);
    d.patientDemographics.dateOfBirth = '1995-01-01';
    d.diabetesHistory.ageAtDiagnosis = 45;
    const r = engine.gradeAssessment(d);
    assert.equal(r.riskCategory, '');
    assert.ok(r.notApplicable.some((x) => x.includes('40-79')));
    assert.ok(r.notApplicable.some((x) => x.includes('age at diagnosis')));
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-RANGE-001'));
  }
};

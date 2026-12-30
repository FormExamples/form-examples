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

  // Out-of-range inputs (age > 79, SBP >= 180, DBP >= 120, TC >= 300, HDL < 30,
  // HbA1c >= 9%, eGFR < 15, uACR > 300, heavy smoking, BMI >= 40, untreated diabetes,
  // full model selected) trigger FLAG-RANGE-001 and every clinical safety flag.
  {
    const d = clone(low);
    d.demographics.age = 82;
    d.bloodPressure.systolicBp = 190;
    d.bloodPressure.diastolicBp = 124;
    d.cholesterolLipids.totalCholesterol = 310;
    d.cholesterolLipids.hdlCholesterol = 25;
    d.metabolicHealth.hasDiabetes = 'yes';
    d.metabolicHealth.hba1cValue = 10.2;
    d.metabolicHealth.hba1cUnit = 'percent';
    d.metabolicHealth.bmi = 42;
    d.renalFunction.egfr = 12;
    d.renalFunction.urineAcr = 350;
    d.smokingHistory.smokingStatus = 'current';
    d.smokingHistory.cigarettesPerDay = 25;
    d.currentMedications.onDiabetesMedication = 'no';
    d.reviewCalculate.modelType = 'full';

    const r = engine.calculateRisk(d);
    assert.equal(r.riskCategory, '');
    assert.ok(r.notApplicable.length >= 1);
    const flags = engine.detectAdditionalFlags(d, r);
    const ids = flags.map((f) => f.id);
    for (const expected of [
      'FLAG-AGE-001',
      'FLAG-BP-001',
      'FLAG-BP-002',
      'FLAG-CHOL-001',
      'FLAG-CHOL-002',
      'FLAG-DM-001',
      'FLAG-RENAL-001',
      'FLAG-RENAL-002',
      'FLAG-SMOKE-001',
      'FLAG-BMI-001',
      'FLAG-MED-002',
      'FLAG-COMBO-001',
      'FLAG-RANGE-001',
      'FLAG-MODEL-001'
    ]) {
      assert.ok(ids.includes(expected), `missing ${expected}`);
    }
  }

  // Valid total CVD inputs with BMI outside 18.5-39.9 triggers FLAG-INCOMPLETE-002
  // (heart failure not calculated while total CVD and ASCVD still compute).
  {
    const d = clone(low);
    d.metabolicHealth.bmi = null;
    d.demographics.heightCm = null;
    d.demographics.weightKg = null;
    const r = engine.calculateRisk(d);
    assert.ok(r.tenYearRiskPercent !== null);
    assert.equal(r.tenYearHeartFailurePercent, null);
    const flags = engine.detectAdditionalFlags(d, r);
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-002'));
  }
};

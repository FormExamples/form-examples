'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'complete-few-risk-factors');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // HHC-002 (type 1 diabetes age >= 40) + HHC-004 (CKD + diabetes) + HHC-017 (normal BP < 120/80).
  const normalBpT1Ckd = structuredClone(state);
  normalBpT1Ckd.bloodPressure.systolicBP = 114;
  normalBpT1Ckd.bloodPressure.diastolicBP = 72;
  normalBpT1Ckd.medicalConditions.hasDiabetes = 'type1';
  normalBpT1Ckd.medicalConditions.hasChronicKidneyDisease = 'yes';
  const rRules = engine.calculateRisk(normalBpT1Ckd);
  assert.ok(rRules.firedRules.some((r) => r.id === 'HHC-002'));
  assert.ok(rRules.firedRules.some((r) => r.id === 'HHC-004'));
  assert.ok(rRules.firedRules.some((r) => r.id === 'HHC-017'));

  // qrisk3-inputs label & next-step helpers.
  assert.equal(engine.inputStatusLabel('not-eligible'), 'QRISK3 not valid');
  assert.equal(engine.inputStatusLabel('complete'), 'Inputs complete');
  assert.equal(engine.inputStatusLabel('incomplete'), 'Incomplete');
  assert.match(engine.nextStepText({ inputStatus: 'not-eligible', missingItems: [] }), /outside ages 25 to 84/);
  assert.match(engine.nextStepText({ inputStatus: 'complete', missingItems: [] }), /inputs on this form are recorded/);
  assert.match(engine.nextStepText({ inputStatus: 'incomplete', missingItems: ['age'] }), /Still needed: age/);

  if (side === 'svelte') {
    const full = engine.gradeAssessment(state);
    assert.equal(full.inputStatus, 'complete');
    assert.deepEqual(full.additionalFlags, []);
  }

  // Individual clinical flags (including calculated TC/HDL ratio fallback).
  check({ bloodPressure: { systolicBP: 185 } }, 'high:BP-001');
  check({ bloodPressure: { diastolicBP: 122 } }, 'high:BP-002');
  check({ cholesterol: { totalHDLRatio: null, totalCholesterol: 8.5, hdlCholesterol: 1.0 } }, 'high:CHOL-001');
  check({ medicalConditions: { hasDiabetes: 'type2' }, cholesterol: { onStatin: 'no' } }, 'medium:DM-001');
  check({
    medicalConditions: { hasChronicKidneyDisease: 'yes', hasDiabetes: 'type2' },
    cholesterol: { onStatin: 'yes' }
  }, 'high:CKD-001');
  check({ smokingAlcohol: { cigarettesPerDay: 25 } }, 'high:SMOKE-001');
  check({ medicalConditions: { hasAtrialFibrillation: 'yes' } }, 'medium:AF-001');
  check({ bodyMeasurements: { bmi: 41 } }, 'high:BMI-001');
  check({ reviewCalculate: { auditScore: 18 } }, 'high:AUDIT-001');
  check({ physicalActivityDiet: { physicalActivityMinutesPerWeek: 15 } }, 'medium:INACT-001');
};

'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'low-risk');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // mmol/L unit conversion and premature family CHD rule in risk-rules.
  const mmol = structuredClone(state);
  mmol.cholesterol.cholesterolUnit = 'mmolL';
  mmol.cholesterol.totalCholesterol = 8.2;
  mmol.cholesterol.hdlCholesterol = 0.7;
  mmol.familyHistory.familyChdHistory = 'yes';
  mmol.familyHistory.familyChdAgeOnset = 'under55';
  const mmolGrade = engine.calculateRisk(mmol);
  assert.ok(mmolGrade.firedRules.some((r) => r.id === 'FRS-003'));
  assert.ok(mmolGrade.firedRules.some((r) => r.id === 'FRS-004'));
  assert.ok(mmolGrade.firedRules.some((r) => r.id === 'FRS-012'));
  assert.deepEqual(
    engine.detectAdditionalFlags(mmol).map((f) => f.id).sort(),
    ['FLAG-CHOL-001', 'FLAG-CHOL-002', 'FLAG-FAM-001']
  );

  // Individual safety and eligibility flags.
  check({ demographics: { age: 25 } }, 'high:ELIG-001');
  check({ demographics: { age: 82 } }, 'high:ELIG-001', 'medium:AGE-001');
  check({ demographics: { age: 76 } }, 'medium:AGE-001');
  check({ medicalHistory: { hasPriorChd: 'yes' } }, 'high:ELIG-002');
  check({ medicalHistory: { hasDiabetes: 'yes' } }, 'high:ELIG-003');
  check({ bloodPressure: { systolicBp: 185 } }, 'high:BP-001', 'medium:MED-002');
  check({ bloodPressure: { diastolicBp: 122 } }, 'high:BP-002');
  check({ cholesterol: { totalCholesterol: 310 } }, 'high:CHOL-001');
  check({ cholesterol: { hdlCholesterol: 28 } }, 'high:CHOL-002');
  check({ smokingHistory: { smokingStatus: 'current' } }, 'medium:SMOKE-001');
  check({ lifestyleFactors: { bmi: 41 } }, 'high:BMI-001');
  check({ lifestyleFactors: { physicalActivity: 'sedentary', bmi: 32 } }, 'medium:LIFE-001');
  check({ familyHistory: { familyChdHistory: 'yes', familyChdAgeOnset: 'under55' } }, 'medium:FAM-001');
};

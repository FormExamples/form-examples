'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'minimal-isolated-mild-period-pain');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // Exercise all flowHeavinessScore branches (moderate = 1, heavy = 2).
  for (const [flow, expectedScore] of [['moderate', 2], ['heavy', 3]]) {
    const s = structuredClone(state);
    s.menstrualHistory.flowHeaviness = flow;
    assert.equal(engine.calculateSymptomScore(s).symptomScore, expectedScore, flow);
  }

  check({ cervicalScreening: { lastSmearDate: '' } }, 'medium:SCREEN-002');
  check({ cervicalScreening: { lastSmearResult: 'abnormal' } }, 'high:SMEAR-001');
  check({ sexualHealth: { stiHistory: 'yes', stiDetails: 'Chlamydia 2023' } }, 'medium:STI-001');
  check({ medicalHistory: { autoimmuneDiseases: 'yes', autoimmuneDiseaseDetails: 'SLE' } }, 'medium:AUTOIMMUNE-001');
  check({ familyHistory: { ovarianCancer: 'yes' } }, 'high:FAMILY-OV-001');
  check({ familyHistory: { breastCancer: 'yes' } }, 'high:FAMILY-BR-001');
  check({ familyHistory: { cervicalCancer: 'yes' } }, 'medium:FAMILY-CX-001');
  check({ familyHistory: { endometriosis: 'yes' } }, 'low:FAMILY-ENDO-001');
  check({ familyHistory: { pcos: 'yes' } }, 'low:FAMILY-PCOS-001');
  check({ cervicalScreening: { hpvVaccination: 'none' } }, 'low:HPV-001');
};

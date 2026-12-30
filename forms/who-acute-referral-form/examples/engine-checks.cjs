'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const s = structuredClone(base.state);
  s.patientIdentification.sex = 'unknown';
  s.facilityAndTransport.modeOfTransfer = 'sea';
  s.assessment.vitalSigns.systolicBloodPressure = 195;
  s.recommendations.precautions.spinalPrecautions = true;
  s.recommendations.precautions.weightBearingRestrictions = true;

  const v = engine.validateReferral(s);
  assert.ok(v);

  const flags = engine.detectFlaggedIssues(s);
  const ids = new Set(flags.map((f) => f.id));
  assert.ok(ids.has('FLAG-VIT-SBP-HIGH'));
  assert.ok(ids.has('FLAG-PRC-SPN'));
  assert.ok(ids.has('FLAG-PRC-WBR'));
};

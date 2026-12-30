'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const res = engine.gradeAssessment(structuredClone(base.state));
  assert.ok(Array.isArray(res.additionalFlags));
  assert.equal(typeof res.timestamp, 'string');
};

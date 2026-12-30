'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  if (typeof engine.gradeAssessment === 'function') {
    const full = engine.gradeAssessment(structuredClone(base.state));
    assert.equal(full.rebaScore, 2);
    assert.equal(full.riskLevel, 'Low risk');
    assert.ok(Array.isArray(full.additionalFlags));
  }
};

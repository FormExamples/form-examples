'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Previous TB with treatment completed -> FLAG-TB-001 (medium priority) + full grader entry point.
  const s = structuredClone(base.state);
  s.respiratoryHistory.tuberculosis = 'yes';
  s.respiratoryHistory.tbTreatmentComplete = 'yes';
  const res = engine.calculateRespirologyGrade(s);
  assert.equal(typeof res.timestamp, 'string');
  const tb = res.additionalFlags.find((f) => f.id === 'FLAG-TB-001');
  assert.ok(tb);
  assert.equal(tb.priority, 'medium');
  assert.match(tb.message, /treatment completed/);
};

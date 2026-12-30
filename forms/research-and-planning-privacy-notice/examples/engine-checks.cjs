'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // National Data Opt-Out triggers FLAG-NATIONAL-OPTOUT-001.
  const s = structuredClone(base.state);
  s.acknowledgementSignature.nationalDataOptOut = 'opt-out';
  const flags = engine.detectAdditionalFlags(s);
  assert.ok(flags.some((f) => f.id === 'FLAG-NATIONAL-OPTOUT-001'));

  if (typeof engine.gradeForm === 'function') {
    const res = engine.gradeForm(s);
    assert.equal(typeof res.timestamp, 'string');
    assert.ok(res.additionalFlags.some((f) => f.id === 'FLAG-NATIONAL-OPTOUT-001'));
  }
};

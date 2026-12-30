'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Signed will with an under-18 witness, irregular execution, and missing dateOfWill.
  {
    const d = structuredClone(personas[1].state);
    d.execution.witnessFirstOver18 = 'no';
    d.execution.witnessesPresentTogether = 'no';
    d.execution.dateOfWill = null;
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-WITNESS-UNDER-18-001'));
    assert.ok(ids.has('F-EXECUTION-001'));
    assert.ok(ids.has('F-DATE-001'));
  }
};

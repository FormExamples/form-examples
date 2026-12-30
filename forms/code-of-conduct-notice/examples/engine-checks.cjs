'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  if (typeof engine.calculateNoticeGrade === 'function') {
    const g = engine.calculateNoticeGrade(structuredClone(base.state));
    assert.equal(g.completenessPercent, 100);
    assert.equal(g.status, 'Complete');
    assert.equal(g.firedRules.length, 0);
    assert.equal(g.additionalFlags.length, 0);
  }
};

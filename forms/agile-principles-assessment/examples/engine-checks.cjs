'use strict';

const assert = require('node:assert/strict');

module.exports = (engine) => {
  // HTML blank assessment factory + insufficient-data flag (< 6 answered principles).
  if (typeof engine.emptyAssessment === 'function') {
    const blank = engine.emptyAssessment();
    const g = engine.calculateMaturity(blank);
    assert.equal(g.answeredCount, 0);
    assert.equal(g.maturity, 'insufficient-data');
    assert.ok(g.additionalFlags.some((f) => f.flagId === 'F-INSUFFICIENT-DATA'));
  }
};

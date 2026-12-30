'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Systolic BP >= 200 (subscore 2) and AVPU 'unresponsive' (subscore 3).
  {
    const s = structuredClone(base.state);
    s.bloodPressure.systolicBloodPressure = 210;
    s.consciousness.avpu = 'unresponsive';
    const g = engine.gradeMews(s);
    assert.equal(g.subscores.systolicBloodPressure, 2);
    assert.equal(g.subscores.avpu, 3);
    assert.equal(g.mewsScore, 5);
    assert.equal(g.singleParameterTrigger, true);
    const flags = Array.isArray(g.flaggedIssues)
      ? g.flaggedIssues
      : engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-REDUCED-CONSCIOUSNESS-001'));
    assert.ok(flags.some((f) => f.id === 'F-SINGLE-PARAMETER-3-001'));
  }
};

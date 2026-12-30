'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // eGFR near the 60 mL/min G2/G3a boundary -> F-CONFIRM-CKD-001 (low).
  {
    const s = clone((d) => {
      d.identification.ageYears = 60;
      d.identification.sex = 'female';
      d.creatinine.serumCreatinine = 95;
    });
    const g = engine.calculateEgfr(s);
    assert.ok(g.egfrStage === 'G2' || g.egfrStage === 'G3a');
    const flags = engine.detectFlaggedIssues(s, g.egfrRaw, g.egfrStage);
    assert.ok(flags.some((f) => f.id === 'F-CONFIRM-CKD-001' && f.priority === 'low'));
  }
};

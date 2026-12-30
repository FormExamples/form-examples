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

  // High bleeding risk without active bleeding + bleeding check incomplete when all scored factors are answered.
  {
    const s = clone((d) => {
      d.bleeding.activeBleeding = '';
      d.bleeding.highBleedingRisk = 'yes';
    });
    const g = engine.calculatePaduaGrade(s);
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-BLEEDING-CONTRAINDICATION-001' && f.description.includes('High bleeding-risk factors present')));
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001' && f.description.includes('bleeding-risk check is incomplete')));
  }
};

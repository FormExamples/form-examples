'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Haemodynamic instability -> F-HAEMODYNAMIC-INSTABILITY-001.
  const s = structuredClone(base.state);
  s.haemodynamic.haemodynamicStatus = 'unstable';
  const g = engine.calculateWellsGrade(s);
  assert.ok(g && typeof g.wellsScore === 'number');
  const flags = engine.detectFlaggedIssues(s, g.wellsScore);
  assert.ok(flags.some((f) => f.id === 'F-HAEMODYNAMIC-INSTABILITY-001'));
};

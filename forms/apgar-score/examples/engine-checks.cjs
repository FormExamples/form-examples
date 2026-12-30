'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Incomplete timepoint with absent pulse (maxTotal > 3) triggers immediate resuscitation flag via absent-sign branch.
  const s = structuredClone(base.state);
  s.timepoints = [
    {
      timepointMinutes: 1,
      appearance: '2',
      pulse: '0',
      grimace: '2',
      activity: '',
      respiration: ''
    }
  ];
  const g = engine.calculateApgarGrade(s);
  assert.equal(g.timepoints[0].total, null);
  assert.ok(g.timepoints[0].maxTotal > 3);
  assert.ok(g.flaggedIssues.some((f) => f.id === 'F-RESUSCITATION-REQUIRED-001'));
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Female patient with AUDIT-C score of 4 -> lower band, but triggers F-SEX-SPECIFIC-CUT-001.
  const s = structuredClone(base.state);
  s.identification.sex = 'female';
  s.items.frequencyOfDrinking = 2;
  s.items.typicalQuantity = 1;
  s.items.heavyEpisodeFrequency = 1;

  const g = engine.calculateAuditcGrade(s);
  assert.equal(g.auditcScore, 4);
  assert.equal(g.riskBand, 'lower');
  const flags = Array.isArray(g.flaggedIssues)
    ? g.flaggedIssues
    : engine.detectFlaggedIssues(s, g.minimumScore);
  assert.ok(flags.some((f) => f.id === 'F-SEX-SPECIFIC-CUT-001'));
};

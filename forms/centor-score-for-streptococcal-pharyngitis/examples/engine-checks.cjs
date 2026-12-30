'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Airway / quinsy red flag triggers F-AIRWAY-QUINSY-001 regardless of score.
  const s = structuredClone(base.state);
  s.redFlags.stridorOrBreathingDifficulty = 'yes';
  s.redFlags.trismus = 'yes';

  const g = engine.calculateCentorGrade(s);
  const flags = Array.isArray(g.flaggedIssues)
    ? g.flaggedIssues
    : engine.detectFlaggedIssues(s, g.mcIsaacScore);
  assert.ok(flags.some((f) => f.id === 'F-AIRWAY-QUINSY-001'));
};

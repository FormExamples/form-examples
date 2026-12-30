'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Previously documented DVT -> F-PREVIOUS-DVT-001.
  const s = structuredClone(base.state);
  s.predisposing.previouslyDocumentedDvt = 'yes';
  const g = engine.calculateWellsGrade(s);
  assert.ok(g && typeof g.wellsScore === 'number');
  const flags = engine.detectFlaggedIssues(s, g.wellsScore);
  assert.ok(flags.some((f) => f.id === 'F-PREVIOUS-DVT-001'));
};

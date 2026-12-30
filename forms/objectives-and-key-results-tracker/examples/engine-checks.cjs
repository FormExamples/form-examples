'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // HTML blank-assessment factory helper.
  if (typeof engine.emptyAssessment === 'function') {
    const empty = engine.emptyAssessment();
    const g = engine.gradeObjective(empty);
    assert.equal(g.computedCompositeRag, 'amber');
    assert.ok(g.flags.some((f) => f.flagCode === 'no-dri'));
  }

  // Moonshot (stretchTier 3) with progress >= 70 -> 'moonshot-progress' flag.
  {
    const s = structuredClone(base.state);
    s.scores.stretchTier = 3;
    s.scores.progressPercent = 75;
    const g = engine.gradeObjective(s);
    assert.equal(g.computedCompositeRag, 'green');
    assert.ok(g.flags.some((f) => f.flagCode === 'moonshot-progress'));
  }
};

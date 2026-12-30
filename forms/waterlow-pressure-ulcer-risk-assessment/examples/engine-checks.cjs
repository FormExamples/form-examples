'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Exercise toggleOption helper (uncheck, exclusive 0-point option, and scored option).
  assert.deepEqual(engine.toggleOption('skinType', ['dry', 'broken'], 'dry', false), ['broken']);
  assert.deepEqual(engine.toggleOption('skinType', ['dry', 'broken'], 'healthy', true), ['healthy']);
  assert.deepEqual(engine.toggleOption('skinType', ['healthy'], 'dry', true), ['dry']);

  // Low risk band (< 10).
  assert.equal(engine.bandForScore(5), 'low');

  // Multiple special risk groups (>= 2 groups contributing points) -> F-MULTIPLE-SPECIAL-RISKS-001.
  {
    const s = structuredClone(base.state);
    s.special.tissueMalnutrition = Array.isArray(s.special.tissueMalnutrition) ? ['smoking'] : 'smoking';
    s.special.neurologicalDeficit = Array.isArray(s.special.neurologicalDeficit) ? ['mild'] : 'mild';
    const g = engine.calculateWaterlowGrade(s);
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-MULTIPLE-SPECIAL-RISKS-001'));
  }
};

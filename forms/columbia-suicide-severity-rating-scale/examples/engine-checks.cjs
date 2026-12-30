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

  // Non-suicidal self-injury raises F-NON-SUICIDAL-SELF-INJURY-001 (medium).
  {
    const s = clone((d) => {
      d.behaviour.nonSuicidalSelfInjury = 'yes';
    });
    const g = engine.calculateCssrsGrade(s);
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-NON-SUICIDAL-SELF-INJURY-001' && f.priority === 'medium'));
  }
};

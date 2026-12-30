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

  // Complete female under 65 with no other risk factors -> score 1 driven by sex alone,
  // low risk band, and F-FEMALE-SEX-MODIFIER-001 flag.
  {
    const s = clone((d) => {
      d.identification.ageYears = 55;
      d.identification.sex = 'female';
    });
    const g = engine.calculateCha2ds2VascGrade(s);
    assert.equal(g.cha2ds2VascScore, 1);
    assert.equal(g.sexPoint, 1);
    assert.equal(g.riskBand, 'low');
    assert.equal(g.anticoagulationRecommendation, 'none');
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-FEMALE-SEX-MODIFIER-001'));
  }
};

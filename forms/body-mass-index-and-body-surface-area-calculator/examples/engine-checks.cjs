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

  const flagsOf = (s, g) =>
    Array.isArray(g.flaggedIssues) ? g.flaggedIssues : engine.detectFlaggedIssues(s, g.bmiRaw);

  // Asian ancestry, BMI >= 27.5 -> T-ASIAN-HIGH-01 + F-ASIAN-HIGH-RISK-001.
  {
    const s = clone((d) => {
      d.identification.ancestry = 'asian';
      d.height.heightCm = 170;
      d.weight.weightKg = 82;
    });
    const g = engine.calculateBmiBsa(s);
    assert.ok(g.firedThresholds.some((t) => t.id === 'T-ASIAN-HIGH-01'));
    assert.ok(flagsOf(s, g).some((f) => f.id === 'F-ASIAN-HIGH-RISK-001'));
  }

  // Asian ancestry, 23 <= BMI < 27.5 -> T-ASIAN-INCREASED-01 + F-ASIAN-INCREASED-RISK-001.
  {
    const s = clone((d) => {
      d.identification.ancestry = 'asian';
      d.height.heightCm = 170;
      d.weight.weightKg = 70;
    });
    const g = engine.calculateBmiBsa(s);
    assert.ok(g.firedThresholds.some((t) => t.id === 'T-ASIAN-INCREASED-01'));
    assert.ok(flagsOf(s, g).some((f) => f.id === 'F-ASIAN-INCREASED-RISK-001'));
  }

  // Physiologically extreme weight + height -> F-EXTREME-VALUE-001.
  {
    const s = clone((d) => {
      d.height.heightCm = 260;
      d.weight.weightKg = 400;
    });
    const g = engine.calculateBmiBsa(s);
    assert.ok(flagsOf(s, g).some((f) => f.id === 'F-EXTREME-VALUE-001'));
  }
};

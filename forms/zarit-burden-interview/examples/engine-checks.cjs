'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Exercise itemByNumber helper.
  const it1 = engine.itemByNumber(1);
  assert.ok(it1 && it1.number === 1);

  // ZBI-22 moderate-to-severe burden band (41-60): 22 items * 2 = 44 -> F-MODERATE-TO-SEVERE-BURDEN-001.
  {
    const s = structuredClone(base.state);
    s.context.instrumentForm = 'zbi22';
    for (let i = 1; i <= 22; i++) {
      s.items[`item${i}`] = 2;
    }
    const g = engine.calculateZaritGrade(s);
    assert.equal(g.totalScore, 44);
    assert.equal(g.burdenBand, 'moderate-to-severe');
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-MODERATE-TO-SEVERE-BURDEN-001'));
  }

  // Incomplete ZBI-22 with low answered sum -> burden band withheld.
  {
    const s = structuredClone(base.state);
    s.context.instrumentForm = 'zbi22';
    for (let i = 1; i <= 22; i++) {
      s.items[`item${i}`] = i <= 5 ? 0 : null;
    }
    const g = engine.calculateZaritGrade(s);
    assert.equal(g.burdenBand, '');
    assert.ok(g.firedItems.some((r) => r.description.includes('withheld')));
  }
};

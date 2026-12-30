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

  // Prothrombin-time prolongation fallback when INR is absent: <4 -> 1, <=6 -> 2, >6 -> 3.
  for (const [pt, expected] of [
    [3, 1],
    [5, 2],
    [8, 3]
  ]) {
    const g = engine.calculateChildPughGrade(
      clone((d) => {
        d.coagulation.inr = null;
        d.coagulation.prothrombinTimeProlongation = pt;
      })
    );
    assert.equal(g.coagulationPoint, expected);
    assert.equal(g.complete, true);
  }
};

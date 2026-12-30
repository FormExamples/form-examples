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

  // First-time patient with Fair composite score (3.0 in 2.5..3.4) -> FLAG-FIRST-VISIT-FAIR.
  {
    const s = clone((d) => {
      d.visitInformation.firstVisit = 'yes';
      for (const sec of [
        'accessScheduling',
        'communication',
        'staffProfessionalism',
        'careQuality',
        'environment',
        'overallSatisfaction'
      ]) {
        for (const [k, v] of Object.entries(d[sec])) {
          if (typeof v === 'number') d[sec][k] = 3;
        }
      }
    });
    const g = engine.calculateSatisfaction(s);
    assert.equal(g.compositeScore, 3);
    assert.equal(g.category, 'Fair');
    const flags = engine.detectAdditionalFlags(s, g.compositeScore);
    assert.ok(flags.some((f) => f.id === 'FLAG-FIRST-VISIT-FAIR' && f.priority === 'low'));
  }
};

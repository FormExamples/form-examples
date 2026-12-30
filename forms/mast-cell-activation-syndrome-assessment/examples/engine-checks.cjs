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

  // Throat tightening >= 2, elevated histamine > 1.0, elevated PGD2 > 0.3.
  {
    const s = clone((d) => {
      d.respiratorySymptoms.throatTightening.severity = 2;
      d.laboratoryResults.histamine = 2.5;
      d.laboratoryResults.prostaglandinD2 = 0.8;
    });
    const g = engine.calculateMCASScore(s);
    assert.ok(g.symptomScore >= 10);
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-RESP-001'));
    assert.ok(flags.some((f) => f.id === 'FLAG-HISTAMINE-001'));
    assert.ok(flags.some((f) => f.id === 'FLAG-PGD2-001'));

    if (typeof engine.calculateMCASGrade === 'function') {
      const full = engine.calculateMCASGrade(s);
      assert.equal(full.symptomScore, g.symptomScore);
      assert.ok(full.additionalFlags.some((f) => f.id === 'FLAG-RESP-001'));
    }
  }
};

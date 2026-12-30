'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Inadequate assistive device fit -> FLAG-DEVICEFIT-001 + Svelte gradeMobility entry point.
  {
    const s = structuredClone(base.state);
    s.assistiveDevices.deviceFitAdequate = 'no';
    const g = engine.calculateTinetti(s);
    assert.equal(g.tinettiTotal, 28);
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-DEVICEFIT-001'));

    if (typeof engine.gradeMobility === 'function') {
      const full = engine.gradeMobility(s);
      assert.equal(full.tinettiTotal, 28);
      assert.ok(full.additionalFlags.some((f) => f.id === 'FLAG-DEVICEFIT-001'));
    }
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Missing both onset time and last known well time triggers FLAG-TIME-001.
  const s = structuredClone(base.state);
  s.symptomOnset.onsetTime = '';
  s.symptomOnset.lastKnownWell = '';

  const g = engine.calculateNIHSS(s);
  assert.ok(g);
  const flags = engine.detectAdditionalFlags(s);
  assert.ok(flags.some((f) => f.id === 'FLAG-TIME-001'));
};

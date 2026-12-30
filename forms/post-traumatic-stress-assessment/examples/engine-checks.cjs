'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Blank PCL-5 items and missing trauma event description -> FLAG-NOT-ASSESSED-001 & FLAG-TRAUMA-UNSPECIFIED-001.
  const s = structuredClone(base.state);
  s.traumaEvent.eventDescription = '';
  for (const group of [
    'clusterBIntrusion',
    'clusterCAvoidance',
    'clusterDNegativeAlterations',
    'clusterEArousalReactivity'
  ]) {
    for (const k of Object.keys(s[group])) {
      s[group][k] = null;
    }
  }
  const g = engine.calculatePcl5(s);
  assert.equal(g.answeredCount, 0);
  const flags = engine.detectAdditionalFlags(
    s,
    g.category,
    g.probableDsm5Diagnosis,
    g.answeredCount
  );
  assert.ok(flags.some((f) => f.id === 'FLAG-NOT-ASSESSED-001'));
  assert.ok(flags.some((f) => f.id === 'FLAG-TRAUMA-UNSPECIFIED-001'));
};

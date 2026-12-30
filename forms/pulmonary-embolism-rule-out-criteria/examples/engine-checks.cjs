'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Blank pre-test probability + hypoxia + tachycardia + prior VTE -> all corresponding flags.
  const s = structuredClone(base.state);
  s.pretest.pretestProbability = '';
  s.vitals.oxygenSaturation = 92;
  s.vitals.heartRate = 112;
  s.criteria.priorVenousThromboembolism = 'yes';
  const g = engine.calculatePercGrade(s);
  const flags = engine.detectFlaggedIssues(s, g);
  for (const id of [
    'F-NOT-APPLICABLE-001',
    'F-HYPOXIA-001',
    'F-TACHYCARDIA-001',
    'F-PRIOR-VTE-001',
    'F-INCOMPLETE-001'
  ]) {
    assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
  }
};

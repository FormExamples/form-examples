'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const s = structuredClone(base.state);
  for (const k of Object.keys(s.majorBleeding.interventions)) {
    if (typeof s.majorBleeding.interventions[k] === 'boolean') {
      s.majorBleeding.interventions[k] = false;
    }
  }
  s.majorBleeding.interventions.tourniquet = true;
  s.majorBleeding.interventions.tourniquetApplicationTime = '';

  s.airway.interventions.chokingCare = true;
  s.airway.assessmentNormal = true;
  s.airway.assessmentFindings = '';

  s.situation.pregnant = 'yes';
  s.exposure.interventions.snakebiteCare = true;

  const v = engine.validateCfar(s);
  assert.ok(v);

  const flags = engine.detectFlaggedIssues(s);
  const ids = new Set(flags.map((f) => f.id));
  for (const id of ['FLAG-MB-002', 'FLAG-MB-003', 'FLAG-AW-002', 'FLAG-PR-001', 'FLAG-EX-002']) {
    assert.ok(ids.has(id), `expected flag ${id}`);
  }

  if (typeof engine.gradeCfar === 'function') {
    const gr = engine.gradeCfar(s);
    assert.ok(gr && Array.isArray(gr.flags) && gr.flags.length >= 5);
  }
};

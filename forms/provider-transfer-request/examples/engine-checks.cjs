'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Medium NEWS2, severe hypertension (>180), drowsy, infectious precautions without details.
  const s = structuredClone(base.state);
  s.assessment.vitalSigns.newsScore = 5;
  s.assessment.vitalSigns.systolicBloodPressure = 192;
  s.assessment.consciousLevel = 'drowsy';
  s.transferLogistics.infectiousPrecautions = true;
  s.transferLogistics.infectiousPrecautionsDetails = '';

  const flags = engine.detectFlaggedIssues(s);
  assert.ok(flags.some((f) => f.id === 'FLAG-VIT-NEWS-MED'));
  assert.ok(flags.some((f) => f.id === 'FLAG-VIT-SBP-HIGH'));
  assert.ok(flags.some((f) => f.id === 'FLAG-LOC-DROWSY'));
  assert.ok(flags.some((f) => f.id === 'FLAG-INF-PRC' && f.message.includes('details not specified')));

  if (typeof engine.gradeTransfer === 'function') {
    const res = engine.gradeTransfer(s);
    assert.equal(typeof res.timestamp, 'string');
    assert.ok(Array.isArray(res.flags));
  }
};

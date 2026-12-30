'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const s = structuredClone(base.state);
  s.facilityDetails.followUpTimeframe = 'more-than-2-weeks';
  s.situation.pregnant = 'unknown';
  s.situation.hospitalized = true;
  s.situation.icuStay = false;
  s.situation.surgery = false;

  const v = engine.validateCounterReferral(s);
  assert.ok(v);

  const flags = engine.detectFlaggedIssues(s);
  assert.ok(flags.some((f) => f.id === 'FLAG-HOSP-001'));
};

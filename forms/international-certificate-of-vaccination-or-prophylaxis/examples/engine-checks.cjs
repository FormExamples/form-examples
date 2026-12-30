'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'Correctly completed yellow fever certificate');

  // VAL015: non-yellow-fever validity end date before start date.
  const endBeforeStart = structuredClone(state);
  endBeforeStart.entryDisease = 'cholera';
  endBeforeStart.entryValidityIsLifetime = 'no';
  endBeforeStart.entryValidityStartsOn = '2026-07-10';
  endBeforeStart.entryValidityEndsOn = '2026-07-05';
  const r1 = engine.validateCertificate(endBeforeStart);
  assert.equal(r1.overallValid, false);
  assert.ok(r1.firedRules.some((r) => r.code === 'VAL015'));

  // VAL016: medical waiver without written reason.
  const waiverNoReason = structuredClone(state);
  waiverNoReason.medicalWaiver = 'yes';
  waiverNoReason.medicalWaiverReason = '';
  const r2 = engine.validateCertificate(waiverNoReason);
  assert.equal(r2.overallValid, false);
  assert.ok(r2.firedRules.some((r) => r.code === 'VAL016'));
};

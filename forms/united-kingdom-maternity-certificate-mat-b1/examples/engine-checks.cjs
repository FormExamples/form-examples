'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Blank certificateType and issuerType -> skips branch-specific rules and flags missing selectors.
  {
    const d = structuredClone(personas[0].state);
    d.certificateType = '';
    d.issuer.issuerType = '';
    const r = engine.validateMatB1(d);
    const ids = new Set(r.firedRules.map((rule) => rule.id));
    assert.ok(ids.has('MATB1-CERT-001'));
    assert.ok(ids.has('MATB1-ISS-001'));
  }

  // Post-confinement (Part B) with actual DOB > 16 weeks before EWC -> MATB1-B-003.
  {
    const d = structuredClone(personas[0].state);
    d.certificateType = 'post';
    d.postConfinement.actualDateOfBirth = '2026-01-01';
    d.postConfinement.expectedDateOfConfinement = '2026-06-01';
    const r = engine.validateMatB1(d);
    assert.ok(r.firedRules.some((rule) => rule.id === 'MATB1-B-003'));
  }

  // Midwife issuer with missing NMC expiry date -> MATB1-MW-003 fires and MATB1-MW-004 returns false.
  {
    const d = structuredClone(personas[2].state);
    d.issuer.midwife.nmcExpiryDate = '';
    const r = engine.validateMatB1(d);
    const ids = new Set(r.firedRules.map((rule) => rule.id));
    assert.ok(ids.has('MATB1-MW-003'));
    assert.ok(!ids.has('MATB1-MW-004'));
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Female in pregnancy age band with ageYears omitted (computed from dates) and pregnancy marked not-applicable,
  // accidental manner with natural causes (manner mismatch), and copies ordered without requester relationship.
  {
    const d = structuredClone(personas[0].state);
    d.decedent.sex = 'female';
    d.decedent.ageYears = null;
    d.decedent.dateOfBirth = '1996-01-01';
    d.death.dateOfDeath = '2026-08-01';
    d.manner.pregnancyStatus = 'not-applicable';
    d.manner.mannerOfDeath = 'accident';
    d.copies.certifiedCopiesRequested = 2;
    d.copies.requesterRelationship = '';
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-PREGNANCY-001'));
    assert.ok(ids.has('F-MANNER-MISMATCH-001'));
  }

  // Blank Part I causes + impossible dates (death before birth, disposition before death, last seen alive after death).
  {
    const d = structuredClone(personas[0].state);
    d.partI.causeIaCondition = '';
    d.partI.causeIbCondition = '';
    d.partI.causeIcCondition = '';
    d.partI.causeIdCondition = '';
    d.decedent.dateOfBirth = '2026-09-01';
    d.death.dateOfDeath = '2026-08-01';
    d.funeral.dispositionDate = '2026-07-01';
    d.certifier.lastSeenAliveDate = '2026-08-10';
    const r = engine.validateCertificate(d);
    assert.equal(r.validityClass, 'incomplete');
    assert.equal(r.underlyingCause, '');
    const flags = engine.detectFlaggedIssues(d);
    assert.ok(flags.some((f) => f.id === 'F-DATES-001'));
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Format/logic rules: endDate < startDate, specificDateRange missing bounds, purpose 'other' missing details, non-string required value.
  {
    const s = clone((d) => {
      d.patientInformation.givenName = null;
      d.authorizationPeriod.startDate = '2026-06-01';
      d.authorizationPeriod.endDate = '2026-01-01';
      d.recordsToRelease.specificDateRange = 'yes';
      d.recordsToRelease.dateFrom = '';
      d.recordsToRelease.dateTo = '';
      d.purposeOfRelease.purpose = 'other';
      d.purposeOfRelease.otherDetails = '';
    });
    const g = engine.validateForm(s);
    for (const id of ['RULE-FMT-003', 'RULE-FMT-004', 'RULE-FMT-005', 'RULE-FMT-006']) {
      assert.ok(g.firedRules.some((r) => r.id === id), `expected ${id}`);
    }
  }

  // Flagged issues: rights-001, sensitive mental-health, missing witness, broad scope, legal.
  {
    const s = clone((d) => {
      d.patientRights.acknowledgedRightToRevoke = 'no';
      d.recordsToRelease.recordTypes = ['mental-health', 'complete-medical-record'];
      d.restrictionsLimitations.excludeMentalHealth = '';
      d.signatureConsent.parentGuardianName = 'A Guardian';
      d.signatureConsent.witnessName = '';
      d.purposeOfRelease.purpose = 'legal';
    });
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-RIGHTS-001',
      'FLAG-SENSITIVE-001',
      'FLAG-WITNESS-001',
      'FLAG-SCOPE-001',
      'FLAG-LEGAL-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }

  // Flagged issues: witness named but unconfirmed, insurance purpose + Svelte gradeForm entry point.
  {
    const s = clone((d) => {
      d.signatureConsent.witnessName = 'W Witness';
      d.signatureConsent.witnessSignatureConfirmed = 'no';
      d.purposeOfRelease.purpose = 'insurance';
    });
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-WITNESS-002'));
    assert.ok(flags.some((f) => f.id === 'FLAG-INSURANCE-001'));

    if (typeof engine.gradeForm === 'function') {
      const full = engine.gradeForm(s);
      assert.ok(full.additionalFlags.some((f) => f.id === 'FLAG-INSURANCE-001'));
    }
  }
};

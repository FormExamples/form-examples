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

  // No tests selected, missing identifiers, unconfirmed match & consent, missing ABO, urgent without reason.
  {
    const s = clone((d) => {
      for (const k of Object.keys(d.tests)) {
        if (typeof d.tests[k] === 'boolean') d.tests[k] = false;
      }
      d.tests.urgentTesting = true;
      d.tests.urgentTestingReason = '';
      d.pathway.donorAboGroup = '';
      d.donor.familyName = '';
      d.sample.identifiersOnSampleCount = null;
      d.sample.sampleAndFormDetailsMatch = false;
      d.requester.consentAndIdentityConfirmed = false;
    });
    const g = engine.calculateGrade(s);
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.triageTier, 'urgent');
    assert.equal(g.identitySafetyBand, 'caution');
    for (const id of [
      'R-APPROP-UNSPECIFIED',
      'R-ID-3PT-02',
      'R-ID-MATCH-01',
      'R-ID-CONSENT-01',
      'R-TRIAGE-02'
    ]) {
      assert.ok(g.firedRules.some((r) => r.ruleId === id), `expected ${id}`);
    }
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-ABO-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-URGENT-REASON-001'));
  }

  // Missing hand-labelled pink tube + ABO B -> A incompatible + AB -> A incompatible.
  {
    const s1 = clone((d) => {
      d.pathway.donorAboGroup = 'b';
      d.pathway.recipientAboGroup = 'a';
      d.sample.samplesEdtaPinkHandLabelledCount = 0;
    });
    const g1 = engine.calculateGrade(s1);
    assert.ok(g1.firedRules.some((r) => r.ruleId === 'R-APPROP-03'));
    assert.ok(g1.firedRules.some((r) => r.ruleId === 'R-ID-HAND-01'));
    assert.ok(g1.flags.some((f) => f.flagId === 'F-HAND-LABELLED-001'));

    const s2 = clone((d) => {
      d.pathway.donorAboGroup = 'ab';
      d.pathway.recipientAboGroup = 'a';
    });
    const g2 = engine.calculateGrade(s2);
    assert.ok(g2.flags.some((f) => f.flagId === 'F-ABO-INCOMPATIBLE-001'));
  }

  // Altruistic donor with recipient named -> F-ALTRUISTIC-RECIPIENT-001.
  {
    const s = clone((d) => {
      d.pathway.donationPathway = 'altruistic';
      d.recipient.familyName = 'Named Recipient';
    });
    const g = engine.calculateGrade(s);
    assert.ok(g.flags.some((f) => f.flagId === 'F-ALTRUISTIC-RECIPIENT-001'));
  }
};

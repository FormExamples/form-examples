'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Too many attorneys & replacements, underage, missing capacity, donor-as-attorney,
  // duplicate attorney, underage replacement, replacement-is-primary, bankrupt attorney,
  // mixed decision rule without scope, CP declarations failed + skill-based missing profession,
  // LST not initialled, signature order violations, witness violations, solicitor flag.
  {
    const d = structuredClone(personas[0].state);
    const baseAtt = structuredClone(d.attorneys[0]);
    d.attorneys = [
      { ...structuredClone(baseAtt), birthDate: '2015-01-01', capacityDeclared: 'no', isBankrupt: 'yes' },
      { ...structuredClone(baseAtt), givenName: d.donor.givenName, familyName: d.donor.familyName, birthDate: d.donor.birthDate },
      structuredClone(baseAtt),
      structuredClone(baseAtt),
      { ...structuredClone(baseAtt), givenName: 'Extra', familyName: 'Fifth' }
    ];
    d.replacementAttorneys = [
      { ...structuredClone(baseAtt), birthDate: '2016-01-01' },
      structuredClone(baseAtt),
      { ...structuredClone(baseAtt), givenName: 'Rep3', familyName: 'One' },
      { ...structuredClone(baseAtt), givenName: 'Rep4', familyName: 'Two' },
      { ...structuredClone(baseAtt), givenName: 'Rep5', familyName: 'Three' }
    ];
    d.decisionRule = 'mixed';
    d.jointDecisionSet = '';
    d.certificateProvider.declaredNotFamily = 'no';
    d.certificateProvider.declaredNotEmployee = 'no';
    d.certificateProvider.declaredNotAttorney = 'no';
    d.certificateProvider.route = 'skill-based';
    d.certificateProvider.profession = '';
    d.certificateProvider.professionRegistrationNumber = '';
    d.lstChoice = 'option-a';
    d.lstDonorInitialled = 'no';
    d.instructions = [
      {
        category: 'medical-treatment-limit',
        statement: 'Limit invasive ventilation when prognosis is terminal.',
        lawfulnessAssessed: 'yes',
        contradictsAdrt: 'no'
      }
    ];
    // Donor signed AFTER certificate provider, CP signed AFTER attorney, witness is attorney & donor.
    d.signatures[0].signedAt = '2026-08-05T09:15:00Z';
    d.signatures[0].witnessIsAttorney = 'yes';
    d.signatures[0].witnessName = `${d.donor.givenName} ${d.donor.familyName}`;
    d.signatures[1].signedAt = '2026-08-04T09:30:00Z';
    d.signatures[2].signedAt = '2026-08-02T09:45:00Z';

    const r = engine.calculateLpaValidity(d);
    const ids = new Set(r.firedRules.map((rule) => rule.ruleId));
    assert.ok(ids.has('R-MCA-ATT-COUNT-MAX'));
    assert.ok(ids.has('R-MCA-REPL-COUNT-MAX'));
    assert.ok(ids.has('R-MCA-ATT-AGE#1'));
    assert.ok(ids.has('R-MCA-ATT-CAP#1'));
    assert.ok(ids.has('R-MCA-ATT-NOT-DONOR#2'));
    assert.ok(ids.has('R-MCA-ATT-DISTINCT'));
    assert.ok(ids.has('R-MCA-REPL-AGE#1'));
    assert.ok(ids.has('R-MCA-REPL-DISTINCT#2'));
    assert.ok(ids.has('R-MCA-ATT-BANKRUPT#1'));
    assert.ok(ids.has('R-MCA-JOINT-MIXED-SCOPE'));
    assert.ok(ids.has('R-MCA-CP-FAM'));
    assert.ok(ids.has('R-MCA-CP-EMP'));
    assert.ok(ids.has('R-MCA-CP-ATT'));
    assert.ok(ids.has('R-MCA-CP-ROUTE'));
    assert.ok(ids.has('R-MCA-LST-INITIAL'));
    assert.ok(ids.has('R-MCA-ORDER-DONOR-FIRST'));
    assert.ok(ids.has('R-MCA-ORDER-CP-BEFORE-ATT'));
    assert.ok(ids.has('R-MCA-WIT-NOT-ATT'));
    assert.ok(ids.has('R-MCA-WIT-NOT-DONOR'));
    const flagIds = new Set(r.additionalFlags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-ATT-BANKRUPT-1'));
    assert.ok(flagIds.has('F-SOLICITOR-001'));
  }

  // Jointly with replacement attorneys, knowledge-based CP < 2 years, missing donor name/address/DOB,
  // and 0-indexed attorney signature.
  {
    const d = structuredClone(personas[0].state);
    d.decisionRule = 'jointly';
    d.replacementAttorneys = [{ ...structuredClone(d.attorneys[0]), givenName: 'Sam', familyName: 'Lee' }];
    d.certificateProvider.route = 'knowledge-based';
    d.certificateProvider.yearsKnownDonor = 1;
    d.donor.givenName = '';
    d.donor.postalAddressAsFullText = '';
    d.donor.birthDate = '';
    d.signatures[2].signerIndex = 0;
    const r = engine.calculateLpaValidity(d);
    const ids = new Set(r.firedRules.map((rule) => rule.ruleId));
    assert.ok(ids.has('R-MCA-JOINT-COLLAPSE'));
    assert.ok(ids.has('R-MCA-CP-ROUTE'));
    assert.ok(ids.has('R-MCA-DONOR-NAME'));
    assert.ok(ids.has('R-MCA-DONOR-ADDRESS'));
    assert.ok(ids.has('R-MCA-DONOR-DOB'));
  }

  // Certificate provider with blank route.
  {
    const d = structuredClone(personas[0].state);
    d.certificateProvider.route = '';
    const r = engine.calculateLpaValidity(d);
    assert.ok(r.firedRules.some((rule) => rule.ruleId === 'R-MCA-CP-ROUTE'));
  }
};

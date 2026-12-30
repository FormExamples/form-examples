'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Ohio: did not hold title on assessment date, circuit-breaker with missing income,
  // passing veteran rating, appeal requested without notice-of-value date.
  {
    const d = structuredClone(personas[5].state);
    d.property.ownerOnAssessmentDate = 'no';
    d.exemptions.claimCircuitBreaker = 'yes';
    d.exemptions.claimVeteran = 'yes';
    d.exemptions.veteranDisabilityPercent = 50;
    d.income.householdIncomeDollars = null;
    d.appeal.appealRequested = 'yes';
    d.appeal.noticeOfValueDate = null;
    const r = engine.gradeApplication(d);
    assert.ok(r.rules.some((rule) => rule.id === 'R-OWNERSHIP-01'));
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-OWNERSHIP-001'));
    assert.ok(ids.has('F-APPEAL-NOTICE-001'));
  }

  // Ohio: circuit-breaker over income limit -> income fail.
  {
    const d = structuredClone(personas[5].state);
    d.exemptions.claimHomestead = 'no';
    d.exemptions.claimSenior = 'no';
    d.exemptions.claimCircuitBreaker = 'yes';
    d.income.householdIncomeDollars = 99999;
    const r = engine.gradeApplication(d);
    assert.equal(r.eligibilityClass, 'likely-ineligible');
  }

  // California: circuit-breaker claimed where state has no statewide circuit-breaker program.
  {
    const d = structuredClone(personas[1].state);
    d.exemptions.claimCircuitBreaker = 'yes';
    const flags = engine.detectFlaggedIssues(d);
    assert.ok(flags.some((f) => f.id === 'F-PROGRAM-CIRCUIT-BREAKER-001'));
  }

  // No exemptions claimed and unanswered assessment-date ownership -> F-NO-EXEMPTION-001, F-MISSING-INFO-001.
  {
    const d = structuredClone(personas[0].state);
    d.exemptions.claimHomestead = 'no';
    d.exemptions.claimSenior = 'no';
    d.exemptions.claimDisability = 'no';
    d.exemptions.claimVeteran = 'no';
    d.exemptions.claimCircuitBreaker = 'no';
    d.property.ownerOnAssessmentDate = '';
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-NO-EXEMPTION-001'));
    assert.ok(ids.has('F-MISSING-INFO-001'));
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Uncontested without signed settlement agreement + decree entered without service or appearance.
  {
    const d = structuredClone(personas[0].state);
    d.filing.caseType = 'uncontested';
    d.property.settlementAgreementSigned = 'no';
    d.decree.decreeEntered = 'yes';
    d.service.serviceMethod = 'none';
    d.service.serviceDate = null;
    d.service.respondentResponded = 'no';
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-DIV-AGREEMENT-001'));
    assert.ok(ids.has('F-DIV-SERVICE-001'));
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Missing saleDate (uses current year for vehicle age) + V5C details mismatch.
  {
    const d = structuredClone(personas[0].state);
    d.sale.saleDate = null;
    d.vehicle.firstRegisteredYear = 2020;
    d.checks.v5cDetailsMatch = 'no';
    const r = engine.assessBillOfSale(d);
    assert.equal(r.classification, 'risk-flagged');
    assert.ok(r.riskFlagCount >= 1);
    const flags = engine.detectFlaggedIssues(d);
    assert.ok(flags.some((f) => f.id === 'F-V5C-MISMATCH-001'));
  }
};

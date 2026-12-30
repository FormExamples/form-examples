'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Positive sale price with blank taxBasis, warranty without description,
  // implausible model year, odometer reading, and state code.
  {
    const d = structuredClone(personas[0].state);
    d.transaction.salePriceAsUsd = 15000;
    d.transaction.taxBasis = '';
    d.terms.asIsClause = 'warranty';
    d.terms.warrantyNote = '';
    d.vehicle.year = 1890;
    d.odometer.readingMiles = 1500000;
    d.transaction.state = 'ZZZ';
    const r = engine.validateBillOfSale(d);
    assert.equal(r.completenessClass, 'incomplete');
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-BOS-013'));
    assert.ok(ids.has('F-BOS-017'));
  }

  // Negative sale price -> implausible data flag.
  {
    const d = structuredClone(personas[0].state);
    d.transaction.salePriceAsUsd = -5;
    const flags = engine.detectFlaggedIssues(d);
    assert.ok(flags.some((f) => f.id === 'F-BOS-017'));
  }
};

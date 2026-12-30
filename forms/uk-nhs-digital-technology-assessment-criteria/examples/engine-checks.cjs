'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const allMet = personas.find((p) => p.name === 'all-met') || personas[0];
  assert.ok(allMet, 'expected all-met persona');

  // Passing assessment with null reviewDueDate -> F-REVIEW-001.
  {
    const s = structuredClone(allMet.state);
    s.assessment.reviewDueDate = null;
    const g = engine.calculateGrade(s);
    assert.equal(g.outcome, 'meets');
    assert.ok(g.flags.some((f) => f.flagId === 'F-REVIEW-001'));
  }

  // Trigger remaining not-met flags: DPIA, DSPT, transfer, cyber cert, NHS Number, company registration.
  {
    const s = structuredClone(allMet.state);
    s.product.handlesPatientData = 'yes';
    s.criteria.a1 = 'not-met';
    s.criteria.d2 = 'not-met';
    s.criteria.d3 = 'not-met';
    s.criteria.d6 = 'not-met';
    s.criteria.e1 = 'not-met';
    s.criteria.f3 = 'not-met';
    const g = engine.calculateGrade(s);
    assert.equal(g.outcome, 'does-not-meet');
    const ids = new Set(g.flags.map((f) => f.flagId));
    for (const id of [
      'F-DPIA-001',
      'F-DSPT-001',
      'F-TRANSFER-001',
      'F-CERT-001',
      'F-NHSNUMBER-001',
      'F-COMPANY-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }
};

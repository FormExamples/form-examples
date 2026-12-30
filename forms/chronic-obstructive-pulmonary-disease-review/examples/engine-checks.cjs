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

  // All core elements present, one supporting element missing -> partial review status.
  {
    const s = clone((d) => {
      d.diagnosis.spirometryConfirmed = '';
    });
    const g = engine.calculateGrade(s);
    assert.equal(g.reviewStatus, 'partial');
    assert.ok(g.firedRules.some((r) => r.id === 'R-COMPLETENESS-PARTIAL-01'));
    assert.ok(g.firedRules.some((r) => r.id === 'R-COMPLETENESS-SUPPORTING-DIAGNOSIS-CONFIRMED'));

    if (typeof engine.gradeCopdReview === 'function') {
      const full = engine.gradeCopdReview(s);
      assert.equal(full.reviewStatus, 'partial');
      assert.equal(full.abeGroup, g.abeGroup);
      assert.ok(Array.isArray(full.flags));
    }
  }
};

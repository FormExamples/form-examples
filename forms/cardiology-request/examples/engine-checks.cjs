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

  // Referral reason 'other' -> R-APPROP-OTHER; exertional syncope + new-onset heart failure flags.
  const s = clone((d) => {
    d.request.referralReason = 'other';
    d.redFlags.exertionalSyncope = true;
    d.redFlags.newOnsetHeartFailure = true;
  });
  const g = engine.calculateGrade(s);
  assert.equal(g.appropriatenessBand, 'may-be-appropriate');
  assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  assert.ok(g.flags.some((f) => f.flagId === 'F-EXERTIONAL-SYNCOPE-001'));
  assert.ok(g.flags.some((f) => f.flagId === 'F-NEW-ONSET-HEART-FAILURE-001'));
};

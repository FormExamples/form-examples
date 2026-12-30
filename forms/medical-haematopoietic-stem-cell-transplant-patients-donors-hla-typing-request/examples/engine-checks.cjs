'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Unspecified subjectRole, missing identifier counts, unconfirmed consent.
  {
    const s = structuredClone(base.state);
    s.request.subjectRole = '';
    s.sample.identifiersOnSampleCount = null;
    s.sample.identifiersOnFormCount = null;
    s.requester.consentAndIdentityConfirmed = false;
    const g = engine.calculateGrade(s);
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.identitySafetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-ID-3PT-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-ID-CONSENT-01'));
  }
};

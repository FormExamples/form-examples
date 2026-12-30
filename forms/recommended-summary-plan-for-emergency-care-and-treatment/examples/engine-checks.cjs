'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // DNACPR without documented discussion + carePreferences fallback + treatmentCeilings fallback.
  const s = structuredClone(base.state);
  s.cpr.cprRecommendation = 'do-not-attempt';
  s.cpr.cprDiscussed = 'no';
  s.preferences.whatMatters = '';
  s.preferences.carePreferences = 'Prioritise comfort and family presence';
  s.ceilings.hospitalTransfer = '';
  s.ceilings.criticalCareAdmission = '';
  s.ceilings.treatmentCeilings = 'Ward-based care only';

  const grade = engine.gradePlan || engine.calculateRespectGrade;
  const g = grade(s);
  assert.equal(g.status, 'complete');
  const flags = engine.detectFlaggedIssues(s);
  assert.ok(flags.some((f) => f.id === 'F-DNACPR-NO-DISCUSSION-001'));
};

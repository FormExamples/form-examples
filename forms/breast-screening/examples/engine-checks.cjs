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

  const flagsOf = (s, g) =>
    Array.isArray(g.flaggedIssues) ? g.flaggedIssues : engine.detectFlaggedIssues(s);

  // Symptomatic pathway, recall not yet assessed, inadequate image, consent declined, overdue (>36 months, day > today).
  {
    const s = clone((d) => {
      d.identification.lastScreenedDate = '2020-01-28';
      d.eligibility.symptomatic = 'yes';
      d.eligibility.consentGiven = 'declined';
      d.mammogram.imageAdequacy = 'inadequate';
      d.reading.readingOutcome = 'recall-for-assessment';
      d.assessment.assessmentPerformed = 'no';
    });
    const g = engine.calculateGrade(s);
    assert.equal(g.eligibilityStatus, 'symptomatic-referral');
    const flags = flagsOf(s, g);
    for (const id of [
      'F-SYMPTOMATIC-WRONG-PATHWAY-001',
      'F-RECALL-FOR-ASSESSMENT-001',
      'F-TECHNICAL-REPEAT-001',
      'F-CONSENT-NOT-GIVEN-001',
      'F-OVERDUE-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Higher-risk surveillance eligibility.
  {
    const s = clone((d) => {
      d.identification.higherRiskSurveillance = 'yes';
    });
    const g = engine.calculateGrade(s);
    assert.equal(g.eligibilityStatus, 'higher-risk-surveillance');
  }

  // Outside age range (<50 on routine recall), unparseable lastScreenedDate, and missing required input (incomplete).
  {
    const s = clone((d) => {
      d.identification.ageYears = 45;
      d.identification.lastScreenedDate = 'not-a-date';
      d.eligibility.consentGiven = '';
    });
    const g = engine.calculateGrade(s);
    assert.equal(g.eligibilityStatus, 'outside-age-range');
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'F-OUTSIDE-AGE-RANGE-001'));
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-RECORD-001'));
  }
};

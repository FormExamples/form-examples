'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected baseline persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // Plausible pairing (family-history + diagnostic) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'family-history';
        d.request.examType = 'diagnostic';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-FAMILY-HISTORY-PLAUSIBLE'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Unspecified indication -> R-APPROP-UNSPECIFIED + F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Explicitly requested two-week-wait with no NG12 symptom triggers -> honoured twoWeekWaitEligible.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.triage.urgency = 'two-week-wait';
      })
    );
    assert.equal(g.triageTier, 'two-week-wait');
    assert.equal(g.twoWeekWaitEligible, true);
    assert.ok(g.flags.some((f) => f.flagId === 'F-SUSPECTED-CANCER-2WW-001'));
  }

  // Nipple discharge + age < 40 on screening mammogram -> F-BLOODY-NIPPLE-DISCHARGE-001 + F-AGE-BELOW-SCREENING-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.patient.dateOfBirth = '2000-01-01';
        d.request.examType = 'screening';
        d.symptoms.symptomNippleDischarge = true;
      })
    );
    assert.equal(g.priorityBand, 'high');
    assert.ok(g.flags.some((f) => f.flagId === 'F-BLOODY-NIPPLE-DISCHARGE-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-AGE-BELOW-SCREENING-001'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

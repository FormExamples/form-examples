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

  const clearTests = (d) => {
    for (const k of Object.keys(d.tests)) d.tests[k] = false;
  };

  // Plausible pairing (suspected-uti + pregnancyTest only) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearTests(d);
        d.context.primaryIndication = 'suspected-uti';
        d.tests.pregnancyTest = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-UTI-PLAUSIBLE'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearTests(d);
        d.context.primaryIndication = 'other';
        d.tests.dipstick = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch pairing (drug-monitoring + dipstick only) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearTests(d);
        d.context.primaryIndication = 'drug-monitoring';
        d.tests.dipstick = true;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-DRUG-MONITORING-MISMATCH'));
  }

  // Unspecified indication + no tests selected -> R-APPROP-UNSPECIFIED, F-NO-TEST-SELECTED-001, F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearTests(d);
        d.context.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-NO-TEST-SELECTED-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Preanalytical cautions: catheterised + currentAntibiotics with culture + twentyFourHourCollection.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.tests.microscopyCultureSensitivity = true;
        d.tests.twentyFourHourCollection = true;
        d.context.catheterised = true;
        d.context.currentAntibiotics = true;
      })
    );
    assert.equal(g.preanalyticalBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-CATHETER'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-ON-ANTIBIOTICS'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-24H'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

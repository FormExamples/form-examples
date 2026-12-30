'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected routine persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // No test selected -> R-APPROP-NO-TEST + F-NO-TEST-SELECTED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.tests.prothrombinTimeInr = false;
      })
    );
    assert.equal(g.appropriatenessScore, 1);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-NO-TEST'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-NO-TEST-SELECTED-001'));
  }

  // Unspecified indication -> R-APPROP-UNSPECIFIED.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
  }

  // "other" indication -> R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Plausible test (anticoagulation-monitoring + fibrinogen only).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.tests.prothrombinTimeInr = false;
        d.tests.fibrinogen = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-ANTICOAGULATION-MONITORING-PLAUSIBLE'));
  }

  // Mismatch (suspected-dvt-pe + thrombophiliaScreen only).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'suspected-dvt-pe';
        d.tests.prothrombinTimeInr = false;
        d.tests.thrombophiliaScreen = true;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-DVT-PE-MISMATCH'));
  }

  // D-dimer for suspected DVT/PE without Wells "unlikely" + unknown citrate fill/ratio.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'suspected-dvt-pe';
        d.clinical.wellsUnlikely = false;
        d.tests.prothrombinTimeInr = false;
        d.tests.dDimer = true;
        d.specimen.citrateTubeFill = '';
        d.specimen.citrateRatioCorrect = 'unknown';
      })
    );
    assert.equal(g.preanalyticalBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-FILL-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-D-DIMER-PRETEST-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

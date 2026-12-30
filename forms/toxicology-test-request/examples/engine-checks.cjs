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

  const clearAssays = (d) => {
    for (const k of Object.keys(d.assays)) d.assays[k] = false;
  };

  // No assay selected -> usually-not-appropriate (1) + R-APPROP-NO-TEST + F-NO-TEST-SELECTED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearAssays(d);
      })
    );
    assert.equal(g.appropriatenessScore, 1);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-NO-TEST'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-NO-TEST-SELECTED-001'));
  }

  // Plausible assay (suspected-overdose + alcoholLevel only) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearAssays(d);
        d.clinical.primaryIndication = 'suspected-overdose';
        d.assays.alcoholLevel = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-OVERDOSE-PLAUSIBLE'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearAssays(d);
        d.clinical.primaryIndication = 'other';
        d.assays.alcoholLevel = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch assay (substance-misuse-screen + lithiumLevel only) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearAssays(d);
        d.clinical.primaryIndication = 'substance-misuse-screen';
        d.assays.lithiumLevel = true;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUBSTANCE-MISUSE-SCREEN-MISMATCH'));
  }

  // Unspecified indication (with an assay selected) -> R-APPROP-UNSPECIFIED.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearAssays(d);
        d.clinical.primaryIndication = '';
        d.assays.salicylateLevel = true;
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
  }

  // Early non-paracetamol sampling (< 2 h) + specimen not collected -> caution timing + R-TIMING-EARLY + F-SPECIMEN-NOT-COLLECTED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        clearAssays(d);
        d.assays.salicylateLevel = true;
        d.clinical.timeSinceIngestionHours = 1;
        d.specimen.specimenCollected = 'no';
      })
    );
    assert.equal(g.timingBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-TIMING-EARLY'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SPECIMEN-NOT-COLLECTED-001'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

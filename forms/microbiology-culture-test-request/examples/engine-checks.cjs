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

  // No microbiology test selected -> usually-not-appropriate (2) + R-APPROP-NO-TEST + F-NO-TEST-SELECTED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        for (const k of Object.keys(d.tests)) d.tests[k] = false;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-NO-TEST'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-NO-TEST-SELECTED-001'));
  }

  // Plausible pairing (urinary-tract-infection + blood-culture) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'urinary-tract-infection';
        d.specimen.specimenType = 'blood-culture';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-URINARY-TRACT-INFECTION-PLAUSIBLE'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch pairing (gastroenteritis + urine) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'gastroenteritis';
        d.specimen.specimenType = 'urine';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-GASTROENTERITIS-MISMATCH'));
  }

  // Unspecified indication + blank clinicalDetails -> R-APPROP-UNSPECIFIED + missing flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = '';
        d.clinical.clinicalDetails = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-DETAILS-001'));
  }

  // Specimen not collected -> reject-risk + R-PREANALYTICAL-NOT-COLLECTED + F-SPECIMEN-NOT-COLLECTED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.specimen.specimenCollected = 'no';
      })
    );
    assert.equal(g.preanalyticalBand, 'reject-risk');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-NOT-COLLECTED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SPECIMEN-NOT-COLLECTED-001'));
  }

  // Non-blood specimen on antibiotics -> caution + R-PREANALYTICAL-ON-ANTIBIOTICS.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.specimen.specimenType = 'urine';
        d.clinical.currentAntibiotics = true;
      })
    );
    assert.equal(g.preanalyticalBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-ON-ANTIBIOTICS'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

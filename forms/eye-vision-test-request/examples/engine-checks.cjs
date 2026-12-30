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

  // Plausible pairing (cataract-assessment + refraction) + flashes/floaters.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.testType = 'refraction';
        d.symptoms.flashesFloaters = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.triageTier, 'emergency');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CATARACT-ASSESSMENT-PLAUSIBLE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-RETINAL-DETACHMENT-001'));
  }

  // "other" indication -> R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch pairing (headache-visual-symptoms + orthoptic-assessment) + suddenLoss -> GCA + sudden visual loss flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'headache-visual-symptoms';
        d.request.testType = 'orthoptic-assessment';
        d.symptoms.suddenLoss = true;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.triageTier, 'emergency');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-HEADACHE-VISUAL-SYMPTOMS-MISMATCH'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SUDDEN-VISUAL-LOSS-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SUSPECTED-GCA-001'));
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

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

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

  // Plausible pairing (palpitations + resting-12-lead) + suspected VT.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.ecgType = 'resting-12-lead';
        d.symptoms.knownArrhythmia = 'vt';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.triageTier, 'urgent');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-PALPITATIONS-PLAUSIBLE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SUSPECTED-VT-001'));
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

  // Mismatch pairing (hypertension + exercise-stress) -> usually-not-appropriate (2) + R-PRIORITY-APPROPRIATENESS.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'hypertension';
        d.request.ecgType = 'exercise-stress';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.priorityBand, 'moderate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-HYPERTENSION-MISMATCH'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PRIORITY-APPROPRIATENESS'));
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

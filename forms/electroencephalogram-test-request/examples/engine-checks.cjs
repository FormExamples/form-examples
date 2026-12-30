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

  // Plausible pairing (suspected-epilepsy + sleep-deprived) + suspected status epilepticus.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.eegType = 'sleep-deprived';
        d.redFlags.suspectedStatusEpilepticus = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.triageTier, 'emergency');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-EPILEPSY-PLAUSIBLE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SUSPECTED-STATUS-EPILEPTICUS-001'));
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

  // Encephalopathy + mismatched EEG type (sleep-deprived) -> usually-not-appropriate (2) + F-ENCEPHALOPATHY-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'encephalopathy';
        d.request.eegType = 'sleep-deprived';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.triageTier, 'urgent');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-ENCEPHALOPATHY-MISMATCH'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ENCEPHALOPATHY-001'));
  }

  // Unspecified indication + missing clinical question.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.clinicalQuestion = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-QUESTION-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

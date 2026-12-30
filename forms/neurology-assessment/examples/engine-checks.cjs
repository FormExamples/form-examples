'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // HTML formatting helpers.
  if (typeof engine.nihssScoreDisplay === 'function') {
    assert.equal(engine.nihssScoreDisplay(5, 5), '5 / 42');
    assert.equal(engine.nihssScoreDisplay(null, 3), 'At least 3 / 42');
    assert.equal(engine.nihssScoreDisplay(null, 0), 'Incomplete');
  }
  if (typeof engine.nihssSeverityDisplay === 'function') {
    assert.equal(engine.nihssSeverityDisplay('', false), 'Incomplete');
    assert.equal(engine.nihssSeverityDisplay('Minor stroke', true), 'At least: Minor stroke');
    assert.equal(engine.nihssSeverityDisplay('No stroke symptoms', false), 'No stroke symptoms');
  }
  if (typeof engine.nihssSeverityClass === 'function') {
    assert.equal(engine.nihssSeverityClass(null, 0), '');
    assert.equal(engine.nihssSeverityClass(0, 0), 'severity-none');
    assert.equal(engine.nihssSeverityClass(2, 2), 'severity-minor');
    assert.equal(engine.nihssSeverityClass(10, 10), 'severity-moderate');
    assert.equal(engine.nihssSeverityClass(18, 18), 'severity-mod-sev');
    assert.equal(engine.nihssSeverityClass(25, 25), 'severity-severe');
  }

  // Status epilepticus, fever + neck stiffness headache red flag, MMSE < 24 + Svelte gradeAssessment.
  {
    const s = structuredClone(base.state);
    s.seizureHistory.statusEpilepticus = 'yes';
    s.headacheAssessment.redFlagFever = 'yes';
    s.headacheAssessment.redFlagNeckStiffness = 'yes';
    s.cognitiveAssessment.mmseScore = 20;
    const g = engine.calculateNIHSS(s);
    assert.equal(g.nihssScore, 0);
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-SEIZURE-001'));
    assert.ok(flags.some((f) => f.id === 'FLAG-HEADACHE-002'));
    assert.ok(flags.some((f) => f.id === 'FLAG-COGNITIVE-002'));

    if (typeof engine.gradeAssessment === 'function') {
      const full = engine.gradeAssessment(s);
      assert.equal(full.nihssScore, 0);
      assert.ok(full.additionalFlags.some((f) => f.id === 'FLAG-SEIZURE-001'));
    }
  }
};

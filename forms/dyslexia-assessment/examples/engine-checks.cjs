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

  // Sensory concerns, ESL learner, and multiple school changes flags.
  {
    const s = clone((d) => {
      d.developmentalHistory.hearingProblems = 'yes';
      d.developmentalHistory.visionProblems = 'yes';
      d.educationalBackground.eslLearner = 'yes';
      d.educationalBackground.attendanceIssues = 'yes';
      d.educationalBackground.schoolChangeCount = 4;
    });
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of ['FLAG-DEV-001', 'FLAG-DEV-002', 'FLAG-EDU-001', 'FLAG-EDU-002', 'FLAG-EDU-003']) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }

  // Display helpers exported on the HTML grader.
  if (typeof engine.severityLabel === 'function') {
    assert.equal(engine.severityLabel('none'), 'No dyslexia');
    assert.equal(engine.severityLabel('mild'), 'Mild dyslexia');
    assert.equal(engine.severityLabel('moderate'), 'Moderate dyslexia');
    assert.equal(engine.severityLabel('severe'), 'Severe dyslexia');
    assert.equal(engine.severityLabel(''), 'Incomplete');
  }
  if (typeof engine.overallSeverityDisplay === 'function') {
    assert.equal(engine.overallSeverityDisplay({ overallSeverity: 'mild', provisional: false }), 'Mild dyslexia');
    assert.equal(engine.overallSeverityDisplay({ overallSeverity: 'mild', provisional: true }), 'At least: Mild dyslexia');
  }
  if (typeof engine.severityClass === 'function') {
    assert.equal(engine.severityClass('none'), 'severity-none');
    assert.equal(engine.severityClass('mild'), 'severity-mild');
    assert.equal(engine.severityClass('moderate'), 'severity-moderate');
    assert.equal(engine.severityClass('severe'), 'severity-severe');
    assert.equal(engine.severityClass(''), '');
  }
};

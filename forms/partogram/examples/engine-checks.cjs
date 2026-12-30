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

  const grade = engine.gradePartogram || engine.calculateGrade;

  // Hypertension, tachycardia, hypotension, proteinuria, and an incomplete observation row.
  {
    const s = clone((d) => {
      d.observations[0].systolicBloodPressure = 148;
      d.observations[0].pulse = 124;
      d.observations[0].urineProtein = '2+';
      d.observations[1].systolicBloodPressure = 84;
      d.observations.push({
        ...structuredClone(d.observations[0]),
        observedAt: '',
        cervicalDilatationCm: null
      });
    });
    const g = grade(s);
    const flags = engine.detectFlaggedIssues(s, g);
    for (const id of [
      'F-HYPERTENSION-001',
      'F-TACHYCARDIA-001',
      'F-HYPOTENSION-001',
      'F-PROTEINURIA-001',
      'F-INCOMPLETE-ROWS-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Empty observations array -> F-INCOMPLETE-NONE-001.
  {
    const s = clone((d) => {
      d.observations = [];
    });
    const g = grade(s);
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-NONE-001'));
  }
};

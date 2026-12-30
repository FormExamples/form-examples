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

  const flagsOf = (s, g) =>
    Array.isArray(g.additionalFlags) ? g.additionalFlags : engine.detectAdditionalFlags(s, g);

  // Two non-critical deficiencies in same domain + slow AED shock + examiner/trainee debrief notes.
  {
    const s = clone((d) => {
      d.sceneSafety.sceneSafe = 'no';
      d.sceneSafety.ppeApplied = 'no';
      d.aedShockDelivery.timeToFirstShockSeconds = 120;
      d.teamDynamicsHandoff.examinerNotes = 'Review scene safety sequence.';
      d.teamDynamicsHandoff.traineeFeedback = 'Will practice PPE checklist.';
    });
    const g = engine.gradeBLS(s);
    assert.equal(g.outcome, 'pass');
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-DOMAIN-SCENE-SAFETY'));
    assert.ok(flags.some((f) => f.id === 'FLAG-AED-SLOW'));
    assert.ok(flags.some((f) => f.id === 'FLAG-DEBRIEF-EXAMINER'));
    assert.ok(flags.some((f) => f.id === 'FLAG-DEBRIEF-TRAINEE'));
  }

  // Single non-critical deficiency -> FLAG-IMPROVE-*.
  {
    const s = clone((d) => {
      d.sceneSafety.sceneSafe = 'no';
    });
    const g = engine.gradeBLS(s);
    assert.equal(g.outcome, 'pass');
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id.startsWith('FLAG-IMPROVE-')));
  }

  // Nothing assessed (answeredCount === 0) -> fail.
  {
    const s = clone((d) => {
      for (const section of Object.values(d)) {
        for (const [k, v] of Object.entries(section)) {
          section[k] = typeof v === 'number' ? null : '';
        }
      }
    });
    const g = engine.gradeBLS(s);
    assert.equal(g.answeredCount, 0);
    assert.equal(g.outcome, 'fail');
  }
};

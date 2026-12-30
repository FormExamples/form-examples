'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const pass = personas[0];
  assert.ok(pass, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(pass.state);
    mut(s);
    return s;
  };

  const flagsOf = (s, g) =>
    Array.isArray(g.additionalFlags) ? g.additionalFlags : engine.detectAdditionalFlags(s, g);

  // Single non-critical deficiency + slow 200m swim + shallow surface dive.
  {
    const s = clone((d) => {
      d.physicalFitnessSwim.swim200mTimeSeconds = 400;
      d.physicalFitnessSwim.surfaceDiveDepthMetres = 1.0;
      d.physicalFitnessSwim.treadWaterTwoMinutes = 'no';
    });
    const g = engine.gradeLifeguard(s);
    assert.equal(g.outcome, 'needs-development');
    assert.equal(g.deficiencies.length, 1);
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-SWIM-200M-SLOW'));
    assert.ok(flags.some((f) => f.id === 'FLAG-DIVE-SHALLOW'));
    assert.ok(flags.some((f) => f.id.startsWith('FLAG-IMPROVE-')));
  }

  // More than two non-critical deficiencies without critical failures -> needs-development.
  {
    const s = clone((d) => {
      d.physicalFitnessSwim.sustainedSurfaceDive = 'no';
      d.physicalFitnessSwim.swim200mMixedStrokes = 'no';
      d.physicalFitnessSwim.treadWaterTwoMinutes = 'no';
    });
    const g = engine.gradeLifeguard(s);
    assert.equal(g.outcome, 'needs-development');
    assert.equal(g.deficiencies.length, 3);
  }

  // Blank / unmarked assessment -> answeredCount 0 -> outcome fail.
  {
    const s = clone((d) => {
      for (const [key, section] of Object.entries(d)) {
        if (!section || typeof section !== 'object') continue;
        for (const field of Object.keys(section)) {
          if (section[field] === 'yes' || section[field] === 'no') section[field] = '';
        }
      }
      d.physicalFitnessSwim.swim50mTimeSeconds = null;
      d.cprAed.compressionRate = null;
      d.cprAed.compressionDepth = null;
    });
    const g = engine.gradeLifeguard(s);
    assert.equal(g.answeredCount, 0);
    assert.equal(g.outcome, 'fail');
  }
};

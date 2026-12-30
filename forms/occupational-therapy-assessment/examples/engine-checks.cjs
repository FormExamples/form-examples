'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Significant difficulty with social participation -> FLAG-SOCIAL-002 + Svelte gradeAssessment.
  {
    const s = structuredClone(base.state);
    s.leisureActivities.socialParticipation.difficulty = 'significant';
    const g = engine.calculateCOPM(s);
    assert.ok(g.performanceScore !== null);
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-SOCIAL-002'));

    if (typeof engine.gradeAssessment === 'function') {
      const full = engine.gradeAssessment(s);
      assert.equal(full.performanceScore, g.performanceScore);
      assert.ok(full.additionalFlags.some((f) => f.id === 'FLAG-SOCIAL-002'));
    }
  }
};

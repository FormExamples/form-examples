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

  // Other bony tenderness + missing hoursSinceInjury + positive age criterion with missing flexion.
  {
    const s = clone((d) => {
      d.age.ageYears = 60;
      d.context.hoursSinceInjury = null;
      d.tenderness.otherBonyTenderness = 'yes';
      d.flexion.unableToFlex90 = '';
    });
    const g = engine.gradeOttawaKnee(s);
    assert.equal(g.xrayIndicated, true);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-OTHER-BONY-TENDERNESS-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-APPLICABILITY-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001' && f.description.includes('does not depend on it')));
  }

  // Non-acute injury (> 168 hours).
  {
    const s = clone((d) => {
      d.context.hoursSinceInjury = 200;
    });
    const g = engine.gradeOttawaKnee(s);
    assert.equal(g.xrayIndicated, false);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-APPLICABILITY-002'));
  }
};

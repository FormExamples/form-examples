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

  // Under-18 patient + unreliable assessment + missing tenderness & weight-bearing inputs.
  {
    const s = clone((d) => {
      d.identification.ageYears = 14;
      d.applicability.assessmentReliable = 'no';
      d.painZones.malleolarZonePain = 'yes';
      d.painZones.midfootZonePain = 'yes';
      d.ankleTenderness.lateralMalleolusTenderness = '';
      d.ankleTenderness.medialMalleolusTenderness = '';
      d.footTenderness.fifthMetatarsalBaseTenderness = '';
      d.footTenderness.navicularTenderness = '';
      d.weightBearing.ableToBearWeightImmediately = '';
      d.weightBearing.ableToBearWeightNow = '';
    });
    const g = engine.gradeOttawaAnkleRules(s);
    assert.equal(g.ankleXrayIndicated, null);
    assert.equal(g.footXrayIndicated, null);
    assert.equal(g.unableToBearWeight, null);
    assert.ok(g.missingItems.length >= 6);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-APPLICABILITY-AGE-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-UNRELIABLE-ASSESSMENT-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001'));
  }
};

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

  // Ambulatory case with incomplete PADSS + missing Aldrete inputs -> padssTotal null + F-INCOMPLETE-ASSESSMENT-001.
  {
    const s = clone((d) => {
      d.identification.ambulatoryCase = 'yes';
      d.padss.padssPain = '';
      d.activity.activity = '';
      d.respiration.respiration = '';
      d.circulation.circulation = '';
      d.consciousness.consciousness = '';
      d.oxygenSaturation.oxygenSaturation = '';
    });
    const g = engine.calculatePacuGrade(s);
    assert.equal(g.padssTotal, null);
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001'));
  }

  // Ambulatory case with complete PADSS < 9 and moderate surgical bleeding -> not street-fit + F-BLEEDING-001.
  {
    const s = clone((d) => {
      d.identification.ambulatoryCase = 'yes';
      d.padss.padssSurgicalBleeding = 'moderate';
      d.padss.padssPain = 'moderate';
    });
    const g = engine.calculatePacuGrade(s);
    assert.equal(g.padssTotal, 8);
    assert.equal(g.padssStreetFit, false);
    assert.ok(g.firedParameters.some((r) => r.id === 'R-PADSS-01' && r.description.includes('not yet street-fit')));
    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-BLEEDING-001'));
  }

  // Svelte helper aldreteValueLabel.
  if (typeof engine.aldreteValueLabel === 'function') {
    assert.ok(engine.aldreteValueLabel('activity', 'all-four').length > 0);
    assert.equal(engine.aldreteValueLabel('activity', ''), 'Not recorded');
  }
};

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

  const flagsOf = (s, g) => (Array.isArray(g.flaggedIssues) ? g.flaggedIssues : engine.detectFlaggedIssues(s, g));

  // Small aneurysm (3.0-4.4 cm) -> annual surveillance.
  {
    const s = clone((d) => {
      d.context.technicianName = 'J. Smith';
      d.measurement.maxAorticDiameterCm = 3.6;
    });
    const g = engine.classifyAaa(s);
    assert.equal(g.category, 'small');
    assert.equal(g.surveillanceBand, 'annual');
    assert.equal(flagsOf(s, g).length, 0);
  }

  // Symptomatic aneurysm with rapid growth (>= 1.0 cm).
  {
    const s = clone((d) => {
      d.context.technicianName = 'J. Smith';
      d.measurement.maxAorticDiameterCm = 4.6;
      d.measurement.priorMaxDiameterCm = 3.5;
      d.observations.symptomatic = 'yes';
    });
    const g = engine.classifyAaa(s);
    assert.equal(g.category, 'medium');
    assert.equal(g.growthCm, 1.1);
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'F-SYMPTOMATIC-ANEURYSM-001'));
    assert.ok(flags.some((f) => f.id === 'F-RAPID-GROWTH-001'));
  }

  // Non-visualised aorta -> rescan band + non-visualised flag.
  {
    const s = clone((d) => {
      d.context.technicianName = 'J. Smith';
      d.measurement.aortaVisualised = 'no';
      d.measurement.maxAorticDiameterCm = null;
    });
    const g = engine.classifyAaa(s);
    assert.equal(g.category, 'non-visualised');
    assert.equal(g.surveillanceBand, 'rescan');
    assert.ok(g.firedRules.some((r) => r.id === 'R-NON-VISUALISED-01'));
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'F-NON-VISUALISED-001'));
  }

  // Visualised = yes but missing diameter, missing consent, missing technician -> incomplete + non-visualised.
  {
    const s = clone((d) => {
      d.context.technicianName = '';
      d.consent.consentGiven = 'no';
      d.measurement.aortaVisualised = 'yes';
      d.measurement.maxAorticDiameterCm = null;
    });
    const g = engine.classifyAaa(s);
    assert.equal(g.category, 'non-visualised');
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'F-NON-VISUALISED-001'));
    assert.ok(flags.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001'));
  }
};

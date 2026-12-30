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
    Array.isArray(g.flaggedIssues) ? g.flaggedIssues : engine.detectFlaggedIssues(s, g);

  // Low risk with aggregate 1-4 (pulse 95 -> 1) -> minimum 4-6 hourly response.
  {
    const s = clone((d) => {
      d.pulse.pulse = 95;
    });
    const g = engine.gradeNews2(s);
    assert.equal(g.aggregate, 1);
    assert.equal(g.riskBand, 'low');
  }

  // Single-parameter red score with aggregate <= 4 (SBP >= 220 -> 3) -> low-medium band.
  {
    const s = clone((d) => {
      d.bloodPressure.systolicBloodPressure = 225;
    });
    const g = engine.gradeNews2(s);
    assert.equal(g.subscores.systolicBp, 3);
    assert.equal(g.aggregate, 3);
    assert.equal(g.riskBand, 'low-medium');
  }

  // Pulse >= 131 (-> 3) + out-of-scope flags (under 16, pregnant, spinal-cord injury).
  {
    const s = clone((d) => {
      d.pulse.pulse = 135;
      d.identification.isUnder16 = 'yes';
      d.identification.isPregnant = 'yes';
      d.identification.hasSpinalCordInjury = 'yes';
    });
    const g = engine.gradeNews2(s);
    assert.equal(g.subscores.pulse, 3);
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'F-OUT-OF-SCOPE-001'));
  }

  // Scale 2 on supplemental oxygen above target: 93-94 -> 1, 95-96 -> 2, >=97 -> 3.
  for (const [spo2, expected] of [
    [94, 1],
    [96, 2],
    [98, 3]
  ]) {
    const s = clone((d) => {
      d.context.spo2Scale = 'scale-2';
      d.oxygenSupport.onOxygen = 'oxygen';
      d.oxygenSaturation.spo2 = spo2;
    });
    const g = engine.gradeNews2(s);
    assert.equal(g.subscores.spo2, expected);
  }
};

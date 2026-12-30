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

  // Unresponsive on ACVPU (Level 1), extreme vitals (SBP >= 220, pulse >= 131, temp >= 39.1),
  // plus stroke and paediatric red-flag discriminators.
  {
    const g = engine.triage(
      clone((d) => {
        d.vitals.consciousnessAcvpu = 'U';
        d.vitals.systolicBp = 225;
        d.vitals.pulse = 135;
        d.vitals.temperature = 39.5;
        d.discriminators.strokeFeatures = 'yes';
        d.discriminators.paediatricRedFlag = 'yes';
      })
    );
    assert.equal(g.priorityLevel, 1);
    assert.ok(g.firedDiscriminators.some((r) => r.id === 'D-ACVPU-UNRESPONSIVE'));
    const flagIds = new Set(g.flaggedIssues.map((f) => f.id));
    assert.ok(flagIds.has('F-STROKE-001'));
    assert.ok(flagIds.has('F-PAEDIATRIC-RED-FLAG-001'));
  }

  // NEWS2 single parameter 3 with aggregate < 7 (SBP 225 -> 3) and moderate pain (5 -> Level 3),
  // plus incomplete vitals when priorityLevel is already determined (not null).
  {
    const g = engine.triage(
      clone((d) => {
        d.vitals.systolicBp = 225;
        d.vitals.temperature = null;
        d.pain.painScore = 5;
      })
    );
    assert.equal(g.priorityLevel, 2);
    assert.ok(g.firedDiscriminators.some((r) => r.id === 'D-PAIN-MODERATE'));
    assert.ok(g.firedDiscriminators.some((r) => r.id === 'D-NEWS2-HIGH'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-VITALS-001'));
  }

  // NEWS2 aggregate 5-6 with no single parameter 3 (pulse 120 [2] + temp 39.5 [2] + SBP 105 [1] = 5 -> D-NEWS2-MEDIUM),
  // and temperature 38.5 -> 1.
  {
    const g = engine.triage(
      clone((d) => {
        d.vitals.pulse = 120;
        d.vitals.temperature = 39.5;
        d.vitals.systolicBp = 105;
      })
    );
    assert.equal(g.news2Total, 5);
    assert.equal(g.priorityLevel, 3);
    assert.ok(g.firedDiscriminators.some((r) => r.id === 'D-NEWS2-MEDIUM'));
  }

  {
    const g = engine.triage(
      clone((d) => {
        d.vitals.temperature = 38.5;
      })
    );
    assert.equal(g.news2Total, 1);
  }
};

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

  // G4 eGFR (15-29), moderate hyperkalaemia (5.5-5.9), and uncontrolled BP above 140/90 target.
  {
    const g = engine.review(
      clone((d) => {
        d.renal.egfr = 22;
        d.bloods.potassium = 5.7;
        d.bloodPressure.systolicBloodPressure = 158;
        d.bloodPressure.diastolicBloodPressure = 94;
      })
    );
    assert.equal(g.gfrCategory, 'G4');
    assert.equal(g.bloodPressureAtTarget, false);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-HYPERKALAEMIA-002' && f.priority === 'medium'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-UNCONTROLLED-BP-001' && f.priority === 'medium'));
  }
};

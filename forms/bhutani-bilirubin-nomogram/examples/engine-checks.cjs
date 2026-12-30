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

  // Provisional exchange threshold (missing gestation, very high TSB) + early onset jaundice (<24h).
  {
    const s = clone((d) => {
      d.identification.gestationalAgeWeeks = null;
      d.measurement.ageHours = 18;
      d.measurement.totalSerumBilirubinUmolL = 500;
      d.riskFactors.earlyOnsetUnder24h = 'yes';
    });
    const g = engine.gradeBhutani(s);
    assert.equal(g.aboveExchange, true);
    assert.equal(g.provisional, true);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-ABOVE-EXCHANGE-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-EARLY-JAUNDICE-001'));
  }

  // Gestation < 23 weeks -> gestationBand 'under23', F-NO-NICE-THRESHOLD-001, F-GESTATION-OUTSIDE-NOMOGRAM-001.
  {
    const s = clone((d) => {
      d.identification.gestationalAgeWeeks = 22;
      d.measurement.ageHours = 24;
      d.measurement.totalSerumBilirubinUmolL = 100;
    });
    const g = engine.gradeBhutani(s);
    assert.equal(g.gestationBand, 'under23');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-NO-NICE-THRESHOLD-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-GESTATION-OUTSIDE-NOMOGRAM-001'));
  }

  // Age out of nomogram range (e.g. 200h) -> outOfRange + F-OUT-OF-RANGE-AGE-001.
  {
    const s = clone((d) => {
      d.identification.gestationalAgeWeeks = 39;
      d.measurement.ageHours = 200;
      d.measurement.totalSerumBilirubinUmolL = 150;
    });
    const g = engine.gradeBhutani(s);
    assert.equal(g.outOfRange, true);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-OUT-OF-RANGE-AGE-001'));
  }
};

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

  // Very-low risk band (Caprini 0 -> early-ambulation).
  {
    const s = clone((d) => {
      d.identification.ageBand = 'under-41';
      d.onePoint.minorSurgery = 'no';
    });
    const g = engine.calculateCapriniGrade(s);
    assert.equal(g.capriniScore, 0);
    assert.equal(g.riskBand, 'very-low');
    assert.equal(g.recommendedProphylaxis, 'early-ambulation');
  }

  // High bleeding risk + thrombophilia + high Caprini -> bleeding downgrade + F-BLEEDING-CONTRAINDICATION-001 + F-KNOWN-THROMBOPHILIA-001.
  {
    const s = clone((d) => {
      d.threePoint.factorVLeiden = 'yes';
      d.fivePoint.stroke = 'yes';
      d.bleeding.highBleedingRisk = 'yes';
    });
    const g = engine.calculateCapriniGrade(s);
    assert.equal(g.riskBand, 'high');
    assert.equal(g.bleedingDowngraded, true);
    assert.equal(g.recommendedProphylaxis, 'mechanical');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-BLEEDING-CONTRAINDICATION-001'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-KNOWN-THROMBOPHILIA-001'));
  }

  // All risk factors answered but bleeding risk blank on high score -> recommendedProphylaxis withheld ('') + incomplete flag.
  {
    const s = clone((d) => {
      d.fivePoint.stroke = 'yes';
      d.bleeding.highBleedingRisk = '';
    });
    const g = engine.calculateCapriniGrade(s);
    assert.equal(g.riskBand, 'high');
    assert.equal(g.recommendedProphylaxis, '');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001'));
  }
};

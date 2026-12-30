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

  // No tests selected + missing identifier counts -> R-APPROP-UNSPECIFIED, R-ID-3PT-02.
  {
    const s = clone((d) => {
      for (const k of Object.keys(d.tests)) {
        if (typeof d.tests[k] === 'boolean') d.tests[k] = false;
      }
      d.sample.identifiersOnSampleCount = null;
    });
    const g = engine.calculateGrade(s);
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-ID-3PT-02'));
  }

  // Post-transfusion monitoring without transfusion count or dates + missing hand-labelled pink tube.
  {
    const s = clone((d) => {
      d.tests.hlaMonitoringPostTransfusion = true;
      d.tests.postTransfusionDatesAndNumber = '';
      d.history.transfusionCount = 0;
      d.sample.samplesEdtaPinkHandLabelledCount = 0;
    });
    const g = engine.calculateGrade(s);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-03'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-ID-HAND-01'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HAND-LABELLED-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-POST-TRANSFUSION-001'));
  }
};

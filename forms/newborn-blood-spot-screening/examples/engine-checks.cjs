'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const flagsOf = (g) => g.flags || g.flaggedIssues;

  // Inadequate sample, out-of-window (day 2), avoidable repeat, SCD carrier,
  // CF declined, and invalid carrier on a non-SCD condition (PKU).
  {
    const s = structuredClone(base.state);
    s.sampleEvent.sampleDate = '2025-01-03';
    s.sampleEvent.ageAtSampleDays = 2;
    s.sampleQuality.sampleAdequacy = 'inadequate';
    s.sampleQuality.spotQualityIssue = 'insufficient';
    s.sampleQuality.isRepeat = 'yes';
    s.sampleQuality.repeatReason = 'inadequate-sample';
    s.conditions.scdResult = 'carrier';
    s.conditions.cfResult = 'declined';
    s.conditions.pkuResult = 'carrier';
    const g = engine.gradeBloodspot(s);
    const flags = flagsOf(g);
    for (const id of [
      'FLAG-SAMPLE-001',
      'FLAG-WINDOW-001',
      'FLAG-REPEAT-001',
      'FLAG-CARRIER-001',
      'FLAG-DECLINED-001',
      'FLAG-INVALID-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }
};

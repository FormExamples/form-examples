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

  // NEWS2 score 5 (medium response): RR 22 (2) + SBP 95 (2) + Temp 35.5 (1) = 5 -> news2-medium flag.
  {
    const s = clone((d) => {
      d.respiratoryRate = 22;
      d.systolicBP = 95;
      d.temperature = 35.5;
      d.vitalSigns.respiratoryRate = 22;
      d.vitalSigns.systolicBP = 95;
      d.vitalSigns.temperature = 35.5;
    });
    const news2 = engine.calculateNEWS2(s);
    assert.equal(news2.totalScore, 5);
    assert.equal(news2.clinicalResponse, 'medium');
    const flags = engine.detectFlaggedIssues(s, news2);
    assert.ok(flags.some((f) => f.id === 'news2-medium'));
  }

  // Missing RR/HR + high SBP (>219 -> 3) + high temp (>39.0 -> 2) covers remaining NEWS2 bands.
  {
    const s = clone((d) => {
      d.respiratoryRate = null;
      d.heartRate = null;
      d.systolicBP = 225;
      d.temperature = 39.5;
      d.vitalSigns.respiratoryRate = null;
      d.vitalSigns.heartRate = null;
      d.vitalSigns.systolicBP = 225;
      d.vitalSigns.temperature = 39.5;
    });
    const news2 = engine.calculateNEWS2(s);
    assert.equal(news2.complete, false);
    assert.equal(news2.parameterScores[0].score, null);
    assert.equal(news2.parameterScores[2].score, 3);
    assert.equal(news2.parameterScores[3].score, null);
    assert.equal(news2.parameterScores[5].score, 2);
  }
};

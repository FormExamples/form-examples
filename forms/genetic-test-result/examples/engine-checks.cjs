'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: normal } = personas.find((p) => p.name === 'negative-result-normal');

  function run(mut) {
    const s = structuredClone(normal);
    mut(s);
    return engine.calculateGrade(s);
  }

  // Missing testType or sampleType withholds normal result
  for (const [label, mut] of [
    ['testType', (s) => { s.testType = ''; }],
    ['sampleType', (s) => { s.sampleType = ''; }],
    [
      'variantClassification without noClinicallySignificantVariant',
      (s) => {
        s.noClinicallySignificantVariant = false;
        s.variantClassification = '';
      }
    ]
  ]) {
    const g = run(mut);
    assert.equal(g.resultClassification, '', `withholds normal for ${label}`);
    assert.equal(g.abnormalitySeverity, '', `withholds severity for ${label}`);
    assert.equal(g.recommendation, '', `withholds recommendation for ${label}`);
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
  }
};

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

module.exports = function check(engine) {
  const normal = personas[0].state;

  // Incidental casts only (normal dipstick) -> R-CLASS-ABNORMAL-02 + minor + routine-follow-up.
  {
    const d = clone(normal);
    d.casts = 'hyaline casts';
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, 'abnormal');
    assert.equal(r.abnormalitySeverity, 'minor');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-CLASS-ABNORMAL-02'));
  }

  // Uncommunicated critical finding -> F-CRITICAL-RESULT-002.
  {
    const d = clone(normal);
    d.suspectedUrosepsis = true;
    d.criticalResultCommunicated = false;
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, 'critical');
    assert.ok(r.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-002'));
  }

  // Significant growth without colony count and without originating request -> F-MISSING-MEASUREMENT-001 + F-DISCREPANCY-001.
  {
    const d = clone(normal);
    d.cultureResult = 'significant-growth';
    d.colonyCountCfuMl = '';
    d.originatingRequestReference = '';
    const r = engine.calculateGrade(d);
    assert.ok(r.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
    assert.ok(r.flags.some((f) => f.flagId === 'F-DISCREPANCY-001'));
  }

  // Abnormal overallResultStatus without a recorded finding -> missing 'finding behind the abnormal status'.
  {
    const d = clone(normal);
    d.overallResultStatus = 'abnormal';
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, 'abnormal');
    assert.equal(r.abnormalitySeverity, '');
    assert.ok(r.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
  }
};

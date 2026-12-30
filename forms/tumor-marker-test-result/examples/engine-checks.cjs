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

  // Insufficient specimen -> inconclusive, withheld abnormalitySeverity, repeat-marker, high inadequate-technique flag.
  {
    const d = clone(normal);
    d.specimenCondition = 'insufficient';
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, 'inconclusive');
    assert.equal(r.abnormalitySeverity, '');
    assert.equal(r.reportingCategory, 'indeterminate');
    assert.equal(r.followUpUrgency, 'recommended');
    assert.equal(r.recommendation, 'repeat-marker');
    assert.ok(r.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high'));
  }

  // Mildly raised abnormal (no action signal) -> abnormal, minor, recommended, routine-follow-up.
  {
    const d = clone(normal);
    d.overallResultStatus = 'abnormal';
    d.specimenCondition = 'haemolysed';
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, 'abnormal');
    assert.equal(r.abnormalitySeverity, 'minor');
    assert.equal(r.followUpUrgency, 'recommended');
    assert.equal(r.recommendation, 'routine-follow-up');
    assert.ok(r.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium'));
  }

  // Rising trend without originating request -> urgent referral + unexpected finding flags.
  {
    const d = clone(normal);
    d.trend = 'rising';
    d.originatingRequestReference = '';
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, 'abnormal');
    assert.equal(r.abnormalitySeverity, 'moderate');
    assert.equal(r.reportingCategory, 'rising-trend-on-treatment');
    assert.equal(r.followUpUrgency, 'urgent');
    assert.ok(r.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));
    assert.ok(r.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));
  }

  // Critical by overallResultStatus without germ-cell marker.
  {
    const d = clone(normal);
    d.overallResultStatus = 'critical';
    d.criticalResultCommunicated = true;
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, 'critical');
    assert.equal(r.reportingCategory, 'critical-result');
    assert.ok(r.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-001'));
    assert.ok(!r.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-002'));
  }

  // No measured marker values -> F-MISSING-MEASUREMENT-001 + F-INCOMPLETE-REPORT-001.
  {
    const d = clone(normal);
    d.psa = null;
    const r = engine.calculateGrade(d);
    assert.equal(r.resultClassification, '');
    assert.ok(r.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
    assert.ok(r.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
  }

  // Exercise measuredMarkerCount helper when exported.
  if (typeof engine.measuredMarkerCount === 'function') {
    assert.equal(engine.measuredMarkerCount(normal), 1);
  }
};

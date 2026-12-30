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

  // Insufficient specimen is inconclusive, withholds severity, recommends repeat specimen, and raises high inadequate-technique flag.
  {
    const d = clone(normal);
    d.specimenCondition = 'insufficient';
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-testing');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
    const flag = g.flags.find((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001');
    assert.ok(flag && flag.priority === 'high');
  }

  // Contaminated specimen without an impression is inconclusive and raises medium inadequate-technique flag.
  {
    const d = clone(normal);
    d.specimenCondition = 'contaminated';
    d.impression = '';
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
    const flag = g.flags.find((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001');
    assert.ok(flag && flag.priority === 'medium');
  }

  // Positive specialised test (C. difficile toxin) without critical organism: abnormal, moderate, recommended, F-ABNORMAL-ACTION-001.
  {
    const d = clone(normal);
    d.specimenType = 'stool';
    d.cDifficileToxin = 'positive';
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'specialised-positive');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-testing');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-001'));
  }

  // Isolated resistance marker (MRSA without significant culture): abnormal, minor, recommended IPC follow-up, F-INCIDENTAL-FINDING-001.
  {
    const d = clone(normal);
    d.resistanceMrsa = true;
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'resistance-marker');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'routine-follow-up');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCIDENTAL-FINDING-001'));
  }

  // Mixed growth with impression recorded: minor severity (mixed-growth), routine follow-up.
  {
    const d = clone(normal);
    d.cultureResult = 'mixed-growth';
    const g = engine.calculateGrade(d);
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'mixed-growth');
    assert.equal(g.recommendation, 'routine-follow-up');
  }
};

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

  // Non-diagnostic examination: inconclusive, withheld severity, recommended repeat imaging, high inadequate-technique flag.
  {
    const d = clone(normal);
    d.examinationAdequacy = 'non-diagnostic';
    d.bloodGlucoseMmolL = 12.5;
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-imaging');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-002'));
  }

  // Limited examination without impression: inconclusive (R-CLASS-INCONCLUSIVE-02), medium inadequate-technique flag.
  {
    const d = clone(normal);
    d.examinationAdequacy = 'limited';
    d.impression = '';
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium'));
  }

  // Incidental-only finding: abnormal (R-CLASS-ABNORMAL-02), minor, recommended (R-FU-RECOMMENDED-03), routine-follow-up.
  {
    const d = clone(normal);
    d.incidentalFinding = true;
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'routine-follow-up');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCIDENTAL-FINDING-001'));
  }

  // Moderate hypermetabolic lesion (SUVmax missing -> F-MISSING-MEASUREMENT-001; measurable lesion >= 10 mm).
  {
    const d = clone(normal);
    d.hypermetabolicLesion = true;
    d.suvMax = null;
    d.largestLesionSizeMm = 14;
    const g = engine.calculateGrade(d);
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'measurable-lesion');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-imaging');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  }

  // Helper check when exported on HTML engine.
  if (typeof engine.isNegativeStudy === 'function') {
    assert.equal(engine.isNegativeStudy(normal), true);
  }
};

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

function gradeWithFlags(engine, data) {
  const r = engine.calculateMeld(data);
  if (typeof engine.detectFlaggedIssues === 'function' && r.flaggedIssues.length === 0) {
    r.flaggedIssues = engine.detectFlaggedIssues(data, r);
  }
  return r;
}

module.exports = function check(engine) {
  const low = personas.find((p) => p.name === 'minimum-score-floor').state;
  const m3 = personas.find((p) => p.name === 'meld-3-with-albumin').state;

  // Missing bilirubinUnit / creatinineUnit / dialysis status withhold score.
  for (const mutate of [
    (d) => { d.bilirubin.bilirubinUnit = ''; },
    (d) => { d.renal.creatinineUnit = ''; },
    (d) => { d.renal.dialysisSessionsPastWeek = null; },
    (d) => { d.renal.cvvhd24h = ''; }
  ]) {
    const d = clone(low);
    mutate(d);
    const r = gradeWithFlags(engine, d);
    assert.equal(r.meldScore, null);
    assert.equal(r.mortalityBand, '');
    assert.ok(r.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001'));
  }

  // Missing sex on MELD 3.0 withholds score.
  {
    const d = clone(m3);
    d.identification.sex = '';
    const r = gradeWithFlags(engine, d);
    assert.equal(r.meldScore, null);
    assert.ok(r.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-ASSESSMENT-001'));
  }

  // Independent safety flags (coagulopathy, dialysis) still surface when score is withheld.
  {
    const d = clone(low);
    d.bilirubin.bilirubin = null;
    d.inr.inr = 3.0;
    d.renal.cvvhd24h = 'yes';
    const r = gradeWithFlags(engine, d);
    assert.equal(r.meldScore, null);
    const ids = r.flaggedIssues.map((f) => f.id);
    assert.ok(ids.includes('F-ON-DIALYSIS-001'));
    assert.ok(ids.includes('F-COAGULOPATHY-001'));
    assert.ok(ids.includes('F-INCOMPLETE-ASSESSMENT-001'));
  }
};

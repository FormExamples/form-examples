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
  const g = engine.calculateNipeGrade(data);
  if (typeof engine.detectFlaggedIssues === 'function' && !g.flaggedIssues) {
    g.flaggedIssues = engine.detectFlaggedIssues(data, g);
  }
  return g;
}

module.exports = function check(engine) {
  const sat = personas[0].state;

  // Absent red reflex, critical postductal saturation, hip instability, hip family history, bilateral undescended testes.
  {
    const d = clone(sat);
    d.identification.sex = 'male';
    d.eyes.eyesRedReflexRight = 'absent';
    d.heart.oxygenSaturationPreductal = 98;
    d.heart.oxygenSaturationPostductal = 90;
    d.hips.barlowTest = 'positive';
    d.riskFactors.familyHistoryHipProblems = 'yes';
    d.testes.testisRight = 'undescended';
    d.testes.testisLeft = 'undescended';
    const g = gradeWithFlags(engine, d);
    assert.equal(g.eyesResult, 'refer');
    assert.equal(g.heartResult, 'refer');
    assert.equal(g.hipsResult, 'refer');
    assert.equal(g.testesResult, 'refer');
    assert.equal(g.overallOutcome, 'refer');
    assert.equal(g.referrals.find((r) => r.component === 'eyes').urgency, 'within-2-weeks');
    assert.equal(g.referrals.find((r) => r.component === 'heart').urgency, 'same-day');
    assert.equal(g.referrals.find((r) => r.component === 'hips').urgency, 'within-2-weeks');
    assert.equal(g.referrals.find((r) => r.component === 'testes').urgency, 'same-day');
    const flagIds = g.flaggedIssues.map((f) => f.id);
    assert.ok(flagIds.includes('F-ABSENT-RED-REFLEX-001'));
    assert.ok(flagIds.includes('F-CYANOSIS-LOW-SATS-001'));
    assert.ok(flagIds.includes('F-HIP-INSTABILITY-001'));
    assert.ok(flagIds.includes('F-HIP-RISK-FACTOR-001'));
    assert.ok(flagIds.includes('F-BILATERAL-UNDESCENDED-TESTES-001'));
  }

  // Unilateral undescended testis: review-6-8-weeks referral without bilateral flag.
  {
    const d = clone(sat);
    d.identification.sex = 'male';
    d.testes.testisRight = 'undescended';
    d.testes.testisLeft = 'descended';
    const g = gradeWithFlags(engine, d);
    assert.equal(g.testesResult, 'refer');
    assert.equal(g.referrals.find((r) => r.component === 'testes').urgency, 'review-6-8-weeks');
    assert.ok(!g.flaggedIssues.some((f) => f.id === 'F-BILATERAL-UNDESCENDED-TESTES-001'));
  }

  // Incomplete screen with missing observations across eyes, heart, hips, and unrecorded sex.
  {
    const d = clone(sat);
    d.identification.sex = '';
    d.eyes.eyesRedReflexRight = '';
    d.heart.heartMurmur = '';
    d.hips.barlowTest = '';
    const g = gradeWithFlags(engine, d);
    assert.equal(g.eyesResult, 'not-examined');
    assert.equal(g.heartResult, 'not-examined');
    assert.equal(g.hipsResult, 'not-examined');
    assert.equal(g.testesResult, 'not-examined');
    assert.equal(g.overallOutcome, 'incomplete');
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-COMPONENT-NOT-EXAMINED-001'));
  }

  // Male infant with unexamined testes covers the testes incomplete branch.
  {
    const d = clone(sat);
    d.identification.sex = 'male';
    d.testes.testisLeft = '';
    const g = gradeWithFlags(engine, d);
    assert.equal(g.testesResult, 'not-examined');
    assert.equal(g.overallOutcome, 'incomplete');
  }
};

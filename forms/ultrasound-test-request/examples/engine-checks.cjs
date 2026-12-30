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
  const routine = personas[0].state;

  // Plausible pairing (abdominal-pain + pelvis) with missing full-bladder prep -> caution + F-PREP-NOT-MET-001.
  {
    const d = clone(routine);
    d.request.primaryIndication = 'abdominal-pain';
    d.request.bodyRegion = 'pelvis';
    d.prep.fullBladderRequired = false;
    const r = engine.calculateGrade(d);
    assert.equal(r.appropriatenessBand, 'may-be-appropriate');
    assert.equal(r.suitabilityBand, 'caution');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-APPROP-ABDOMINAL-PAIN-PLAUSIBLE'));
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-SUIT-PELVIS-BLADDER-NOT-FLAGGED'));
    assert.ok(r.flags.some((f) => f.flagId === 'F-PREP-NOT-MET-001'));
  }

  // "other" indication -> R-APPROP-OTHER.
  {
    const d = clone(routine);
    d.request.primaryIndication = 'other';
    const r = engine.calculateGrade(d);
    assert.equal(r.appropriatenessBand, 'may-be-appropriate');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch (testicular-pain + abdomen) -> usually-not-appropriate -> query-referrer.
  {
    const d = clone(routine);
    d.request.primaryIndication = 'testicular-pain';
    d.request.bodyRegion = 'abdomen';
    const r = engine.calculateGrade(d);
    assert.equal(r.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(r.recommendation, 'query-referrer');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-APPROP-TESTICULAR-PAIN-MISMATCH'));
  }

  // Unspecified bodyRegion + primaryIndication -> R-APPROP-UNSPECIFIED, R-SUIT-UNKNOWN, F-MISSING-INDICATION-001, F-INCOMPLETE-REQUEST-001.
  {
    const d = clone(routine);
    d.request.primaryIndication = '';
    d.request.bodyRegion = '';
    const r = engine.calculateGrade(d);
    assert.equal(r.suitabilityBand, '');
    assert.equal(r.recommendation, 'query-referrer');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-SUIT-UNKNOWN'));
    assert.ok(r.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(r.flags.some((f) => f.flagId === 'F-INCOMPLETE-REQUEST-001'));
  }

  // Red flags: suspectedTesticularTorsion (emergency) + suspectedDvt (urgent), even when urgency is blank.
  {
    const d = clone(routine);
    d.triage.urgency = '';
    d.redFlags.suspectedTesticularTorsion = true;
    d.redFlags.suspectedDvt = true;
    const r = engine.calculateGrade(d);
    assert.equal(r.triageTier, 'emergency');
    assert.ok(r.flags.some((f) => f.flagId === 'F-SUSPECTED-TESTICULAR-TORSION-001'));
    assert.ok(r.flags.some((f) => f.flagId === 'F-SUSPECTED-DVT-URGENT-001'));
  }

  // Blank urgency with no red flags withholds triageTier and fires R-TRIAGE-UNSPECIFIED.
  {
    const d = clone(routine);
    d.triage.urgency = '';
    const r = engine.calculateGrade(d);
    assert.equal(r.triageTier, '');
    assert.equal(r.targetTimeframe, '');
    assert.equal(r.recommendation, 'query-referrer');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-TRIAGE-UNSPECIFIED'));
  }

  // Exercise detectFlags fallback when prepRequirements is omitted.
  if (typeof engine.detectFlags === 'function') {
    const flags = engine.detectFlags(routine, { suitabilityBand: 'caution' });
    assert.ok(flags.some((f) => f.flagId === 'F-PREP-NOT-MET-001'));
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected routine persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // Plausible pairing (lower-urinary-tract-symptoms + rigid-cystoscopy) + anticoagulant with agent.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.procedure = 'rigid-cystoscopy';
        d.bleeding.takingAnticoagulant = true;
        d.bleeding.anticoagulantAgent = 'Apixaban';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.riskBand, 'high');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-LOWER-URINARY-TRACT-SYMPTOMS-PLAUSIBLE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-BLEEDING-RISK-ANTICOAG-001'));
  }

  // "other" indication + anticoagulant without named agent.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.bleeding.takingAnticoagulant = true;
        d.bleeding.anticoagulantAgent = '';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-BLEEDING-RISK-ANTICOAG-001'));
  }

  // Mismatch pairing (visible-haematuria + unsupported procedure) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'visible-haematuria';
        d.request.procedure = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-VISIBLE-HAEMATURIA-MISMATCH'));
  }

  // Non-visible haematuria age >= 60 with dysuria -> NICE NG12 2WW eligible.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'non-visible-haematuria';
        d.patient.age = 65;
        d.symptoms.symptomDysuria = true;
      })
    );
    assert.equal(g.twoWeekWaitEligible, true);
    assert.equal(g.triageTier, 'two-week-wait');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-URGENCY-2WW-NON-VISIBLE-HAEMATURIA'));
  }

  // Unspecified indication -> R-APPROP-UNSPECIFIED + F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

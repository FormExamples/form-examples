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

  // Unspecified indication -> R-APPROP-UNSPECIFIED.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
  }

  // Plausible pairing (surgery + antibody-screen).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.requestType = 'antibody-screen';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SURGERY-PLAUSIBLE'));
  }

  // "other" indication -> R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch (surgery + emergency-o-negative) -> R-APPROP-SURGERY-MISMATCH + emergency bypass.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.requestType = 'emergency-o-negative';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.triageTier, 'stat');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SURGERY-MISMATCH'));
  }

  // NICE NG24 haemoglobin threshold branches (anaemia + crossmatch).
  {
    const high = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'anaemia';
        d.request.requestType = 'crossmatch';
        d.indication.currentHaemoglobin = 105;
      })
    );
    assert.equal(high.appropriatenessScore, 2);
    assert.equal(high.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(high.firedRules.some((r) => r.ruleId === 'R-APPROP-NG24-ABOVE-THRESHOLD'));

    const near = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'anaemia';
        d.request.requestType = 'crossmatch';
        d.indication.currentHaemoglobin = 78;
      })
    );
    assert.equal(near.appropriatenessScore, 5);
    assert.equal(near.appropriatenessBand, 'may-be-appropriate');
    assert.ok(near.firedRules.some((r) => r.ruleId === 'R-APPROP-NG24-NEAR-THRESHOLD'));

    const below = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'anaemia';
        d.request.requestType = 'crossmatch';
        d.indication.acuteCoronarySyndrome = true;
        d.indication.currentHaemoglobin = 78;
      })
    );
    assert.equal(below.appropriatenessScore, 8);
    assert.equal(below.appropriatenessBand, 'usually-appropriate');
    assert.ok(below.firedRules.some((r) => r.ruleId === 'R-APPROP-NG24-BELOW-THRESHOLD'));
  }

  // Unchecked labelling + known antibodies + previous transfusion reaction.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.sample.labellingCheckComplete = false;
        d.history.knownAntibodies = true;
        d.history.previousTransfusionReaction = true;
      })
    );
    assert.equal(g.identitySafetyBand, 'caution');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-IDENTITY-LABELLING-UNCHECKED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISLABEL-RISK-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-KNOWN-ANTIBODIES-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREVIOUS-REACTION-001'));
  }

  // Unconfirmed positive patient ID (with labelling complete) -> F-MISLABEL-RISK-002.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.patient.positivePatientIdConfirmed = false;
      })
    );
    assert.equal(g.identitySafetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-IDENTITY-PATIENT-ID-UNCONFIRMED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISLABEL-RISK-002'));
  }
};

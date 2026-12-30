'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected baseline persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // Plausible pairing (dating + nuchal-translucency) with borderline dating window (11w0d for dating).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'dating';
        d.request.requestedScanType = 'nuchal-translucency';
        d.dating.gestationalAgeWeeks = 10;
        d.dating.gestationalAgeDays = 3;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.windowFit, 'borderline');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-DATING-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-WINDOW-NUCHAL-TRANSLUCENCY-BORDERLINE'));
  }

  // "other" indication + windowless scanType (presentation) -> R-APPROP-OTHER + R-WINDOW-NO-WINDOW.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.request.requestedScanType = 'presentation';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.windowFit, 'appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-WINDOW-NO-WINDOW'));
  }

  // Mismatch pairing (dating + cervical-length) at 3w0d (outside all windows, no recommendedScanType).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'dating';
        d.request.requestedScanType = 'cervical-length';
        d.dating.gestationalAgeWeeks = 3;
        d.dating.gestationalAgeDays = 0;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.windowFit, 'outside-window');
    assert.equal(g.recommendedScanType, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-DATING-MISMATCH'));
    const wm = g.flags.find((f) => f.flagId === 'F-WINDOW-MISMATCH-001');
    assert.ok(wm);
    assert.match(wm.suggestedAction, /Confirm the requested scan type/);
  }

  // Unspecified indication + incomplete dating -> R-APPROP-UNSPECIFIED, R-WINDOW-UNKNOWN, F-MISSING-INDICATION-001, F-INCOMPLETE-DATING-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.dating.gestationalAgeWeeks = null;
        d.dating.gestationalAgeDays = null;
        d.dating.lastMenstrualPeriodDate = '';
        d.dating.estimatedDueDate = '';
      })
    );
    assert.equal(g.windowFit, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-WINDOW-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-DATING-001'));
  }

  // Emergency red flags: suspectedEctopic, haemodynamicallyUnstable, heavy bleeding, severe pain, suspected praevia.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'antepartum-haemorrhage';
        d.request.requestedScanType = 'placental-location';
        d.symptoms.suspectedEctopic = true;
        d.symptoms.haemodynamicallyUnstable = true;
        d.symptoms.vaginalBleeding = 'heavy';
        d.symptoms.abdominalPain = 'severe';
      })
    );
    assert.equal(g.triageTier, 'emergency');
    const flagIds = new Set(g.flags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-SUSPECTED-ECTOPIC-001'));
    assert.ok(flagIds.has('F-HAEMODYNAMIC-INSTABILITY-001'));
    assert.ok(flagIds.has('F-HEAVY-BLEEDING-001'));
    assert.ok(flagIds.has('F-SEVERE-PAIN-001'));
    assert.ok(flagIds.has('F-SUSPECTED-PRAEVIA-001'));
  }

  // Growth restriction with reduced fetal movements + previous FGR + maternal hypertension -> FGR + pre-eclampsia + RFM flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'growth-restriction';
        d.request.requestedScanType = 'growth';
        d.dating.gestationalAgeWeeks = 32;
        d.dating.gestationalAgeDays = 0;
        d.symptoms.reducedFetalMovements = true;
        d.riskFactors.previousGrowthRestriction = true;
        d.riskFactors.hypertension = true;
      })
    );
    assert.equal(g.triageTier, 'urgent');
    const flagIds = new Set(g.flags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-REDUCED-FETAL-MOVEMENTS-001'));
    assert.ok(flagIds.has('F-SUSPECTED-SEVERE-FGR-001'));
    assert.ok(flagIds.has('F-PRE-ECLAMPSIA-001'));
  }

  // Unknown scanType fallback in evaluateWindowFit + appropriatenessBand helper.
  if (typeof engine.evaluateWindowFit === 'function') {
    const w = engine.evaluateWindowFit('unlisted-scan', 100);
    assert.equal(w.fit, 'appropriate');
    assert.equal(w.firedRule.ruleId, 'R-WINDOW-NO-WINDOW');
  }
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

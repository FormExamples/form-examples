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

  // Plausible pairing (cancer-staging + head) + non-IV contrast ('none') + pregnant.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.bodyRegion = 'head';
        d.contrast.contrastRequired = 'none';
        d.radiation.pregnancyStatus = 'pregnant';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.contrastSafetyBand, 'safe');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CANCER-STAGING-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-CONTRAST-OK'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-001'));
  }

  // "other" indication + possible pregnancy + moderate prior contrast reaction.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.radiation.pregnancyStatus = 'possible';
        d.contrast.previousContrastReaction = 'moderate';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.contrastSafetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-PRIOR-REACTION'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-CONTRAST-ALLERGY-002'));
  }

  // Mismatch (pulmonary-embolism + head) + borderline eGFR (30-44) + metformin.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'pulmonary-embolism';
        d.request.bodyRegion = 'head';
        d.contrast.egfr = 38;
        d.contrast.metformin = true;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.contrastSafetyBand, 'caution');
    assert.equal(g.renalRisk, true);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-PULMONARY-EMBOLISM-MISMATCH'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-EGFR-BORDERLINE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-METFORMIN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-METFORMIN-CONTRAST-001'));
  }

  // Severe renal impairment (eGFR < 30) with IV contrast -> contraindicated + R-SAFETY-EGFR-LOW.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.contrast.egfr = 24;
      })
    );
    assert.equal(g.contrastSafetyBand, 'contraindicated');
    assert.equal(g.renalRisk, true);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-EGFR-LOW'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-RENAL-IMPAIRMENT-001'));
  }

  // Missing eGFR + known renalImpairment + unknown previousContrastReaction with IV contrast.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.contrast.egfr = null;
        d.contrast.renalImpairment = true;
        d.contrast.previousContrastReaction = 'unknown';
      })
    );
    assert.equal(g.contrastSafetyBand, 'caution');
    assert.equal(g.provisional, true);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-EGFR-MISSING'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-RENAL-IMPAIRMENT-002'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-EGFR-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // Unspecified indication + blank bodyRegion -> R-APPROP-UNSPECIFIED, R-SAFETY-DOSE-UNKNOWN, F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.bodyRegion = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.estimatedDoseBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-DOSE-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

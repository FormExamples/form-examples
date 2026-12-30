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

  // Plausible pairing (suspected-ms + spine-lumbar) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'suspected-ms';
        d.request.bodyRegion = 'spine-lumbar';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-MS-PLAUSIBLE'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch pairing (epilepsy + pelvis) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'epilepsy';
        d.request.bodyRegion = 'pelvis';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-EPILEPSY-MISMATCH'));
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

  // Referrer preliminary status 'unsafe' (with no implants) -> needs-mri-physics-review + R-SAFETY-REFERRER-UNSAFE.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.safety.mriSafetyStatus = 'unsafe';
      })
    );
    assert.equal(g.mriSafetyBand, 'needs-mri-physics-review');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-REFERRER-UNSAFE'));
  }

  // Referrer preliminary status 'needs-review' -> needs-mri-physics-review + R-SAFETY-REFERRER-NEEDS-REVIEW.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.safety.mriSafetyStatus = 'needs-review';
      })
    );
    assert.equal(g.mriSafetyBand, 'needs-mri-physics-review');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-REFERRER-NEEDS-REVIEW'));
  }

  // Orbital foreign body + aneurysm clip + claustrophobia + pregnancy without gadolinium.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.safety.metallicForeignBodyEye = true;
        d.safety.aneurysmClip = true;
        d.safety.claustrophobia = true;
        d.contrast.contrastRequired = 'none';
        d.contrast.pregnancyStatus = 'pregnant';
      })
    );
    assert.equal(g.mriSafetyBand, 'contraindicated');
    assert.ok(g.flags.some((f) => f.flagId === 'F-ORBITAL-FOREIGN-BODY-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-FERROMAGNETIC-ANEURYSM-CLIP-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-CLAUSTROPHOBIA-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-002'));
  }

  // IV gadolinium with missing eGFR + previous severe reaction + pregnant -> unknown renal flag + reaction + F-PREGNANCY-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.contrast.contrastRequired = 'iv-gadolinium';
        d.contrast.egfr = null;
        d.contrast.previousGadoliniumReaction = 'severe';
        d.contrast.pregnancyStatus = 'pregnant';
      })
    );
    assert.equal(g.contrastRenalFlag, 'unknown');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-CONTRAST-EGFR-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-GADOLINIUM-RENAL-003'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-GADOLINIUM-REACTION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-001'));
  }

  // IV gadolinium with eGFR < 30 -> contraindicated + F-GADOLINIUM-RENAL-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.contrast.contrastRequired = 'iv-gadolinium';
        d.contrast.egfr = 22;
      })
    );
    assert.equal(g.contrastRenalFlag, 'contraindicated');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-CONTRAST-EGFR-LT30'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-GADOLINIUM-RENAL-001'));
  }

  // IV gadolinium with eGFR 30-59 -> caution + F-GADOLINIUM-RENAL-002.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.contrast.contrastRequired = 'iv-gadolinium';
        d.contrast.egfr = 45;
      })
    );
    assert.equal(g.contrastRenalFlag, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-CONTRAST-EGFR-30-60'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-GADOLINIUM-RENAL-002'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

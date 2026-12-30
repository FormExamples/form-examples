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

  // Plausible pairing (suspected-bone-metastases + gallium-octreotide) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'suspected-bone-metastases';
        d.request.scanType = 'gallium-octreotide';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-BONE-METASTASES-PLAUSIBLE'));
  }

  // "other" indication + "other" scanType -> R-APPROP-OTHER + R-DOSE-OTHER-UNKNOWN.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.request.scanType = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.radiationDoseBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-DOSE-OTHER-UNKNOWN'));
  }

  // Mismatch pairing (pulmonary-embolism + bone-scan) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'pulmonary-embolism';
        d.request.scanType = 'bone-scan';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-PULMONARY-EMBOLISM-MISMATCH'));
  }

  // Unspecified indication + scanType -> R-APPROP-UNSPECIFIED, R-DOSE-UNKNOWN, F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.scanType = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.equal(g.radiationDoseBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-DOSE-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Possible pregnancy + breastfeeding + recentOtherNuclearScan -> caution + all three flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.safety.pregnancyStatus = 'possible';
        d.safety.breastfeeding = true;
        d.safety.recentOtherNuclearScan = true;
      })
    );
    assert.equal(g.prepSafetyBand, 'caution');
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-002'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-BREASTFEEDING-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-RECENT-RADIONUCLIDE-INTERFERENCE-001'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

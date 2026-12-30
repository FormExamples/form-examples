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

  // Plausible pairing (treatment-response + psma-pet) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'treatment-response';
        d.request.scanType = 'psma-pet';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-TREATMENT-RESPONSE-PLAUSIBLE'));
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

  // Mismatch pairing (solitary-pulmonary-nodule + amyloid-pet) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'solitary-pulmonary-nodule';
        d.request.scanType = 'amyloid-pet';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SOLITARY-PULMONARY-NODULE-MISMATCH'));
  }

  // Unspecified indication + scanType -> R-APPROP-UNSPECIFIED, R-SAFETY-DOSE-UNKNOWN, F-MISSING-INDICATION-001.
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
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-DOSE-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Possible pregnancy + elevated glucose (7 < g <= 11) + breastfeeding -> caution + flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.scanType = 'fdg-pet-ct';
        d.preparation.pregnancyStatus = 'possible';
        d.preparation.bloodGlucoseMmolL = 9.0;
        d.preparation.breastfeeding = true;
      })
    );
    assert.equal(g.prepSafetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-PREGNANCY-POSSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-GLUCOSE-ELEVATED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-BREASTFEEDING'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-002'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-BREASTFEEDING-001'));
  }

  // Exercise appropriatenessBand and maxTier helpers.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
  if (typeof engine.maxTier === 'function') {
    assert.equal(engine.maxTier('routine', 'urgent'), 'urgent');
    assert.equal(engine.maxTier('emergency', 'urgent'), 'emergency');
  }
};

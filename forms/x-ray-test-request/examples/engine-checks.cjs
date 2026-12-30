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

  // Plausible pairing (chest + foreign-body) + pregnant (low-dose region -> caution) + recentSimilarXray.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.bodyRegion = 'chest';
        d.request.primaryIndication = 'foreign-body';
        d.safety.pregnancyStatus = 'pregnant';
        d.safety.recentSimilarXray = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.radiationSafetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CHEST-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-PREGNANT'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-REPEAT'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-REPEAT-RECENT-IMAGING-001'));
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

  // Mismatch pairing (chest + arthritis) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.bodyRegion = 'chest';
        d.request.primaryIndication = 'arthritis';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CHEST-MISMATCH'));
  }

  // Unspecified bodyRegion + primaryIndication with valid justification -> R-APPROP-UNSPECIFIED, R-SAFETY-OK (no dose), F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.bodyRegion = '';
        d.request.primaryIndication = '';
      })
    );
    assert.equal(g.radiationDoseBand, '');
    assert.equal(g.radiationSafetyBand, 'safe');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-OK'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // Lateralised region (knee) with 'not-applicable' laterality -> F-WRONG-LATERALITY-RISK-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.bodyRegion = 'knee';
        d.request.primaryIndication = 'joint-pain';
        d.request.laterality = 'not-applicable';
      })
    );
    assert.ok(g.flags.some((f) => f.flagId === 'F-WRONG-LATERALITY-RISK-001'));
  }

  // High-dose region (spine-lumbar) -> F-HIGH-DOSE-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.bodyRegion = 'spine-lumbar';
        d.request.primaryIndication = 'trauma-fracture';
      })
    );
    assert.equal(g.radiationDoseBand, 'high');
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-DOSE-001'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

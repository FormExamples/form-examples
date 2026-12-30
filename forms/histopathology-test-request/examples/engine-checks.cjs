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

  // Plausible pairing (cancer-staging + biopsy) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'cancer-staging';
        d.specimen.specimenType = 'biopsy';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CANCER-STAGING-PLAUSIBLE'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Missing fixative on a specified specimen -> caution + R-SPECIMEN-NO-FIXATIVE.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.specimen.fixative = '';
      })
    );
    assert.equal(g.specimenQualityBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SPECIMEN-NO-FIXATIVE'));
  }

  // Urgent frozen section -> two-week-wait with immediate timeframe + F-FROZEN-SECTION-URGENT-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.specimen.specimenType = 'frozen-section';
        d.specimen.fixative = 'fresh';
        d.urgency.urgentFrozenSection = true;
      })
    );
    assert.equal(g.triageTier, 'two-week-wait');
    assert.equal(g.targetTimeframe, 'Immediate (intra-operative)');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-URGENCY-FROZEN-SECTION'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-FROZEN-SECTION-URGENT-001'));
  }

  // Missing primaryIndication + clinicalDetails -> F-MISSING-INDICATION-001 + F-MISSING-CLINICAL-DETAILS-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.indication.primaryIndication = '';
        d.indication.clinicalDetails = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-DETAILS-001'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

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

  // Plausible pairing (haematuria + other) + fresh collected specimen (2h ago).
  {
    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'haematuria';
        d.request.specimenType = 'other';
        d.collection.specimenCollected = 'yes';
        d.collection.collectionDatetime = twoHoursAgo;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.preanalyticalBand, 'ok');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-HAEMATURIA-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-FRESH'));
  }

  // "other" indication + ageing collected specimen (30h ago) + previous high-grade cytology.
  {
    const thirtyHoursAgo = new Date(Date.now() - 30 * 3600 * 1000).toISOString();
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.context.previousAbnormalCytology = 'high-grade';
        d.collection.specimenCollected = 'yes';
        d.collection.collectionDatetime = thirtyHoursAgo;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.preanalyticalBand, 'caution');
    assert.equal(g.triageTier, 'two-week-wait');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PREANALYTICAL-AGEING'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREVIOUS-HIGH-GRADE-CYTOLOGY-001'));
  }

  // Mismatch pairing (cervical-screening + urine-cytology) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'cervical-screening';
        d.request.specimenType = 'urine-cytology';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-CERVICAL-SCREENING-MISMATCH'));
  }

  // Unspecified indication + missing clinical details.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.clinicalDetails = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-DETAILS-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

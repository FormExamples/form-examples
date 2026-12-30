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

  // No panel selected -> R-APPROP-NO-TEST + F-NO-TEST-SELECTED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.panels.hba1cMonitoring = false;
      })
    );
    assert.equal(g.appropriatenessScore, 1);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.recommendation, 'reject');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-NO-TEST'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-NO-TEST-SELECTED-001'));
  }

  // Unspecified indication -> R-APPROP-UNSPECIFIED + F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }

  // "other" indication -> R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Plausible panels (diabetes-monitoring + lipidProfile) -> R-APPROP-DIABETES-MONITORING-PLAUSIBLE.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.panels.hba1cMonitoring = false;
        d.panels.lipidProfile = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-DIABETES-MONITORING-PLAUSIBLE'));
  }

  // Mismatch (thyroid-symptoms + lipidProfile) -> R-APPROP-THYROID-SYMPTOMS-MISMATCH.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'thyroid-symptoms';
        d.panels.hba1cMonitoring = false;
        d.panels.lipidProfile = true;
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-THYROID-SYMPTOMS-MISMATCH'));
  }

  // Pre-analytical cautions: fasting unknown + collected without date + difficult venous access + BBV + STAT requested.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.preanalytical.fastingRequired = true;
        d.preanalytical.fastingStatus = 'unknown';
        d.preanalytical.specimenCollected = 'yes';
        d.preanalytical.collectionDate = '';
        d.safety.difficultVenousAccess = true;
        d.safety.knownBloodBorneVirus = true;
        d.triage.urgency = 'stat';
      })
    );
    assert.equal(g.preanalyticalBand, 'caution');
    assert.equal(g.triageTier, 'stat');
    const ruleIds = new Set(g.firedRules.map((r) => r.ruleId));
    assert.ok(ruleIds.has('R-PREANALYTICAL-FASTING-UNKNOWN'));
    assert.ok(ruleIds.has('R-PREANALYTICAL-NO-COLLECTION-TIME'));
    assert.ok(ruleIds.has('R-PREANALYTICAL-DIFFICULT-ACCESS'));
    assert.ok(ruleIds.has('R-TRIAGE-STAT-REQUESTED'));
    const flagIds = new Set(g.flags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-FASTING-REQUIRED-NOT-MET-001'));
    assert.ok(flagIds.has('F-BLOOD-BORNE-VIRUS-PRECAUTION-001'));
    assert.ok(flagIds.has('F-STAT-CRITICAL-001'));
  }

  // Routine monitoring without clinical details + FBC + U&E + lipidProfile -> retest-interval + duplicate + missing-details flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.clinical.primaryIndication = 'routine-monitoring';
        d.clinical.clinicalDetails = '';
        d.panels.hba1cMonitoring = false;
        d.panels.fullBloodCount = true;
        d.panels.ureaElectrolytes = true;
        d.panels.lipidProfile = true;
        d.preanalytical.fastingStatus = 'fasting';
      })
    );
    const flagIds = new Set(g.flags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-RETEST-INTERVAL-BREACH-001'));
    assert.ok(flagIds.has('F-DUPLICATE-RECENT-TEST-001'));
    assert.ok(flagIds.has('F-MISSING-CLINICAL-DETAILS-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

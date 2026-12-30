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

  // Plausible pairing (familial-cancer + whole-exome) + consent obtained without counselling offered.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.testType = 'whole-exome';
        d.consent.consentObtained = true;
        d.consent.geneticCounsellingOffered = false;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.consentCounsellingBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-FAMILIAL-CANCER-PARTIAL'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CONSENT-COUNSELLING-NOT-OFFERED'));
  }

  // "other" indication + non-predictive without consent obtained -> caution + F-CONSENT-NOT-OBTAINED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.consent.consentObtained = false;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.consentCounsellingBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CONSENT-NOT-OBTAINED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-CONSENT-NOT-OBTAINED-001'));
  }

  // Mismatch pairing (pharmacogenomics + karyotype) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'pharmacogenomics';
        d.request.testType = 'karyotype';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-PHARMACOGENOMICS-MISMATCH'));
  }

  // Predictive test without consent -> not-met + F-PREDICTIVE-CONSENT-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'predictive-family-history';
        d.request.testType = 'predictive-presymptomatic';
        d.consent.consentObtained = false;
        d.consent.geneticCounsellingOffered = true;
      })
    );
    assert.equal(g.consentCounsellingBand, 'not-met');
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREDICTIVE-CONSENT-001'));
  }

  // Unspecified indication + missing clinical details + missing family history.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.clinical.clinicalDetails = '';
        d.clinical.familyHistory = '';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-DETAILS-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-FAMILY-HISTORY-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

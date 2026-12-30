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

  // Plausible pairing (dysphagia + barium-meal) + pregnant + contrast allergy.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.studyType = 'barium-meal';
        d.safety.pregnancyStatus = 'pregnant';
        d.safety.contrastAllergy = true;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.safetyBand, 'contraindicated');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-DYSPHAGIA-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-PREGNANCY-IONISING'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-CONTRAST-ALLERGY'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-CONTRAST-ALLERGY-001'));
  }

  // "other" indication + unknown pregnancy status + high radiation dose (barium-enema).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.request.studyType = 'barium-enema';
        d.safety.pregnancyStatus = 'unknown';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.safetyBand, 'caution');
    assert.equal(g.radiationDoseBand, 'high');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-PREGNANCY-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-002'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-RADIATION-DOSE-001'));
  }

  // Mismatch pairing (vesicoureteric-reflux + barium-swallow) -> usually-not-appropriate (2).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'vesicoureteric-reflux';
        d.request.studyType = 'barium-swallow';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-VESICOURETERIC-REFLUX-MISMATCH'));
  }

  // Blank pregnancy status on ionising study -> safety band withheld + F-UNANSWERED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.safety.pregnancyStatus = '';
      })
    );
    assert.equal(g.safetyBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SAFETY-INCOMPLETE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // Unspecified indication + blank studyType + blank clinicalQuestion -> R-APPROP-UNSPECIFIED, R-DOSE-UNSPECIFIED, missing flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.studyType = '';
        d.request.clinicalQuestion = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.radiationDoseBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-DOSE-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-QUESTION-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

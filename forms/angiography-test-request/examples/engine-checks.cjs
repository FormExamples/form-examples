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

  // Plausible pairing (suspected-coronary-disease + catheter-dsa) + anticoagulation + metformin + moderate eGFR.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.angiographyType = 'catheter-dsa';
        d.contrast.egfr = 38;
        d.contrast.metformin = true;
        d.bleeding.takingAnticoagulant = true;
        d.bleeding.anticoagulantAgent = 'Apixaban';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.safetyBand, 'caution');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-CORONARY-DISEASE-PLAUSIBLE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-RENAL-IMPAIRMENT-002'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-METFORMIN-CONTRAST-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-BLEEDING-RISK-ANTICOAG-001'));
  }

  // Anticoagulant without named agent + contrast allergy with contrast.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.angiographyType = 'catheter-dsa';
        d.contrast.contrastAllergy = true;
        d.bleeding.takingAnticoagulant = true;
        d.bleeding.anticoagulantAgent = '';
      })
    );
    assert.equal(g.safetyBand, 'contraindicated');
    assert.equal(g.flags.find((f) => f.flagId === 'F-CONTRAST-ALLERGY-001')?.priority, 'high');
    assert.ok(g.flags.some((f) => f.flagId === 'F-HIGH-BLEEDING-RISK-ANTICOAG-001'));
  }

  // Contrast allergy without contrast -> medium priority F-CONTRAST-ALLERGY-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.contrast.contrastRequired = 'none';
        d.contrast.contrastAllergy = true;
      })
    );
    assert.equal(g.flags.find((f) => f.flagId === 'F-CONTRAST-ALLERGY-001')?.priority, 'medium');
  }

  // "other" indication + pregnant on ionising radiation -> R-APPROP-OTHER + F-PREGNANCY-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.pregnancy.pregnancyStatus = 'pregnant';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.safetyBand, 'contraindicated');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-001'));
  }

  // Mismatch (suspected-pulmonary-embolism + mr-angiography) -> usually-not-appropriate (2) + emergency.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'suspected-pulmonary-embolism';
        d.request.angiographyType = 'mr-angiography';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.triageTier, 'emergency');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-PULMONARY-EMBOLISM-MISMATCH'));
  }

  // Possible pregnancy + missing IR(ME)R justification -> F-PREGNANCY-002 + F-MISSING-IRMER-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.pregnancy.pregnancyStatus = 'possible';
        d.pregnancy.irMeRJustification = '';
      })
    );
    assert.equal(g.safetyBand, 'caution');
    assert.ok(g.flags.some((f) => f.flagId === 'F-PREGNANCY-002'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-IRMER-001'));
  }

  // Unspecified indication + blank pregnancyStatus on ionising radiation + blank clinicalQuestion.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.clinicalQuestion = '';
        d.pregnancy.pregnancyStatus = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.safetyBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-QUESTION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

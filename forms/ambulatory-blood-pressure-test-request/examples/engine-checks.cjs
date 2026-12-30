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

  // Unspecified indication + missing clinic BP + missing clinical question.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.clinicalQuestion = '';
        d.bloodPressure.clinicBpSystolic = null;
        d.bloodPressure.clinicBpDiastolic = null;
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINIC-BP-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-QUESTION-001'));
  }

  // Diagnosing hypertension with low clinic BP (<140/90) -> usually-not-appropriate (3).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'diagnose-hypertension';
        d.bloodPressure.clinicBpSystolic = 122;
        d.bloodPressure.clinicBpDiastolic = 76;
      })
    );
    assert.equal(g.appropriatenessScore, 3);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-LOW-BP-NO-INDICATION'));
  }

  // Diagnosing hypertension with no clinic BP -> may-be-appropriate (6) + R-APPROP-DIAGNOSIS-NO-BP.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'diagnose-hypertension';
        d.bloodPressure.clinicBpSystolic = null;
        d.bloodPressure.clinicBpDiastolic = null;
      })
    );
    assert.equal(g.appropriatenessScore, 6);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-DIAGNOSIS-NO-BP'));
  }

  // Severe diastolic alone (systolic blank, diastolic >= 120) -> severe priority + urgent.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.bloodPressure.clinicBpSystolic = null;
        d.bloodPressure.clinicBpDiastolic = 124;
      })
    );
    assert.equal(g.appropriatenessScore, 4);
    assert.equal(g.triageTier, 'urgent');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SEVERE-BP-PRIORITY'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SEVERE-HYPERTENSION-001'));
  }

  // Accelerated hypertension (>=200/130) -> F-ACCELERATED-HYPERTENSION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.bloodPressure.clinicBpSystolic = 205;
        d.bloodPressure.clinicBpDiastolic = 132;
      })
    );
    assert.equal(g.triageTier, 'urgent');
    assert.ok(g.flags.some((f) => f.flagId === 'F-ACCELERATED-HYPERTENSION-001'));
  }

  // Remaining indication branches + hypotension-dizziness escalation + large-arm BMI caution.
  const indicationCases = [
    ['white-coat-hypertension', 8, 'usually-appropriate', 'R-APPROP-WHITE-COAT-HYPERTENSION'],
    ['resistant-hypertension', 7, 'usually-appropriate', 'R-APPROP-RESISTANT'],
    ['treatment-monitoring', 5, 'may-be-appropriate', 'R-APPROP-TREATMENT-MONITORING'],
    ['pregnancy-hypertension', 6, 'may-be-appropriate', 'R-APPROP-PREGNANCY'],
    ['other', 5, 'may-be-appropriate', 'R-APPROP-OTHER']
  ];
  for (const [indication, score, band, ruleId] of indicationCases) {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = indication;
      })
    );
    assert.equal(g.appropriatenessScore, score);
    assert.equal(g.appropriatenessBand, band);
    assert.ok(g.firedRules.some((r) => r.ruleId === ruleId));
  }

  // Hypotension symptoms with dizziness + high BMI (>=35) -> R-APPROP-HYPOTENSION, R-TRIAGE-HYPOTENSION-SYMPTOMS, R-SUIT-LARGE-ARM.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'hypotension-symptoms';
        d.symptoms.symptomDizziness = true;
        d.patient.bodyMassIndex = 38;
      })
    );
    assert.equal(g.appropriatenessScore, 6);
    assert.equal(g.suitabilityBand, 'caution');
    assert.equal(g.triageTier, 'urgent');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-HYPOTENSION'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-TRIAGE-HYPOTENSION-SYMPTOMS'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SUIT-LARGE-ARM'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};

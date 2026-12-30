'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // No criteria assessed -> answeredCount 0 -> fail outcome.
  {
    const s = clone((d) => {
      for (const [sec, obj] of Object.entries(d)) {
        if (sec === 'traineeDetails') continue;
        for (const k of Object.keys(obj)) obj[k] = '';
      }
    });
    const g = engine.gradeFirstAid(s);
    assert.equal(g.answeredCount, 0);
    assert.equal(g.outcome, 'fail');
  }

  // Single non-critical deficiency -> needs-development + FLAG-IMPROVE-* + trainee & debrief notes flags.
  {
    const s = clone((d) => {
      d.primarySurveyDRABC.airwayManagement = 'no';
      d.recordingReportingHandover.traineeFeedback = 'Needs practice on head tilt-chin lift.';
      d.recordingReportingHandover.debriefNotes = 'Schedule quick re-check next session.';
    });
    const g = engine.gradeFirstAid(s);
    assert.equal(g.outcome, 'needs-development');
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-IMPROVE-FAW-PS-AIRWAY'));
    assert.ok(ids.has('FLAG-DEBRIEF-TRAINEE'));
    assert.ok(ids.has('FLAG-DEBRIEF-NOTES'));
  }

  // Three non-critical deficiencies in Primary Survey (0 critical failures) -> fail outcome
  // + FLAG-MULTI-DEF (high) + FLAG-DOMAIN-PRIMARY-SURVEY.
  {
    const s = clone((d) => {
      d.primarySurveyDRABC.airwayManagement = 'no';
      d.primarySurveyDRABC.breathingCheck = 'no';
      d.primarySurveyDRABC.circulationAssessment = 'no';
    });
    const g = engine.gradeFirstAid(s);
    assert.equal(g.criticalFailures.length, 0);
    assert.equal(g.deficiencies.length, 3);
    assert.equal(g.outcome, 'fail');
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-MULTI-DEF'));
    assert.ok(ids.has('FLAG-DOMAIN-PRIMARY-SURVEY'));
  }

  // Specific skill flags: CPR compressions & ventilations, response check, dressing, EpiPen technique.
  {
    const s = clone((d) => {
      d.cprAed.effectiveCompressions = 'no';
      d.cprAed.effectiveVentilations = 'no';
      d.primarySurveyDRABC.responseCheck = 'no';
      d.bleedingWoundCare.appliedDressingCorrectly = 'no';
      d.medicalEmergencies.recognisedAnaphylaxis = 'yes';
      d.medicalEmergencies.administeredEpiPenSafely = 'no';
    });
    const g = engine.gradeFirstAid(s);
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-CPR-COMPRESSIONS',
      'FLAG-CPR-VENTILATIONS',
      'FLAG-PS-RESPONSE',
      'FLAG-BLEED-DRESSING',
      'FLAG-MED-EPIPEN'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }
};

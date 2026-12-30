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

  // All items blank -> answeredCount 0 -> fail outcome.
  {
    const s = clone((d) => {
      for (const sec of [
        'sceneSizeUp',
        'primarySurvey',
        'historySecondaryAssessment',
        'reassessment',
        'criticalCriteriaReview'
      ]) {
        for (const k of Object.keys(d[sec])) d[sec][k] = '';
      }
    });
    const g = engine.gradePsychomotor(s);
    assert.equal(g.answeredCount, 0);
    assert.equal(g.outcome, 'fail');
  }

  // Single non-critical deficiency -> FLAG-IMPROVE-* + debrief note flag.
  {
    const s = clone((d) => {
      d.historySecondaryAssessment.sampleAllergies = 'no';
      d.criticalCriteriaReview.debriefNotes = 'Review SAMPLE order during debrief.';
    });
    const g = engine.gradePsychomotor(s);
    assert.equal(g.outcome, 'pass');
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-IMPROVE-EMT-HX-SAMPLE-A'));
    assert.ok(ids.has('FLAG-NOTE-DEBRIEF'));
  }

  // Exactly two non-critical deficiencies in primary survey -> FLAG-PS-IMPRESSION, FLAG-PS-MENTAL,
  // FLAG-PS-INCOMPLETE, FLAG-IMPROVE-PAIR.
  {
    const s = clone((d) => {
      d.primarySurvey.generalImpression = 'no';
      d.primarySurvey.mentalStatus = 'no';
    });
    const g = engine.gradePsychomotor(s);
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-PS-IMPRESSION'));
    assert.ok(ids.has('FLAG-PS-MENTAL'));
    assert.ok(ids.has('FLAG-PS-INCOMPLETE'));
    assert.ok(ids.has('FLAG-IMPROVE-PAIR'));
  }

  // Missed both reassessment vitals & focused exam -> FLAG-RA-MISSED;
  // plus enough non-critical deficiencies (0 critical) to fall below 80% -> fail + FLAG-BELOW-THRESHOLD.
  {
    const s = clone((d) => {
      d.reassessment.repeatsVitals = 'no';
      d.reassessment.repeatsFocusedExam = 'no';
      d.historySecondaryAssessment.chiefComplaint = 'no';
      d.historySecondaryAssessment.historyOnsetOpqrst = 'no';
      d.historySecondaryAssessment.sampleSignsSymptoms = 'no';
      d.historySecondaryAssessment.sampleAllergies = 'no';
      d.historySecondaryAssessment.sampleMedications = 'no';
      d.historySecondaryAssessment.samplePastHistory = 'no';
      d.historySecondaryAssessment.sampleLastIntake = 'no';
      d.historySecondaryAssessment.sampleEvents = 'no';
      d.historySecondaryAssessment.focusedExam = 'no';
    });
    const g = engine.gradePsychomotor(s);
    assert.equal(g.criticalFailures.length, 0);
    assert.equal(g.outcome, 'fail');
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-RA-MISSED'));
    assert.ok(ids.has('FLAG-BELOW-THRESHOLD'));
  }

  // >= 3 reassessment deficiencies without both repeatsVitals & repeatsFocusedExam being 'no' -> FLAG-RA-WEAK.
  {
    const s = clone((d) => {
      d.reassessment.repeatsMentalStatus = 'no';
      d.reassessment.repeatsAirway = 'no';
      d.reassessment.repeatsBreathing = 'no';
    });
    const g = engine.gradePsychomotor(s);
    const flags = engine.detectAdditionalFlags(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-RA-WEAK'));
  }
};

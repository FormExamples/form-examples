'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-adequate-study');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });
  for (const blank of [null, undefined]) {
    for (const field of ['impression', 'findingsNarrative']) {
      assert.equal(grade({ [field]: blank }).resultClassification, '', field);
    }
    assert.equal(grade({ clinicalHistory: blank }).resultClassification, 'normal');
    const alert = grade({ impression: blank, originatingRequestReference: blank, severeHypertension: true });
    assert.equal(alert.followUpUrgency, 'critical-alert');
    assert.ok(alert.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));
  }

  for (const period of ['daytime', 'twentyFourHour']) {
    for (const part of ['Systolic', 'Diastolic']) {
      const field = period + 'Average' + part;
      assert.equal(grade({ [field]: null }).resultClassification, 'normal', field);
    }
  }
  for (const blank of [null, undefined, '', NaN]) {
    const split = grade({ daytimeAverageDiastolic: blank, twentyFourHourAverageSystolic: blank });
    assert.equal(split.resultClassification, '');
    assert.ok(split.reportCompletenessPercent < 100);
    assert.ok(split.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  }

  for (const recordingAdequate of [true, false]) {
    const classify = (validReadingsPercent) => grade({ recordingAdequate, validReadingsPercent });
    for (const invalid of [-1, 101, NaN]) assert.equal(classify(invalid).resultClassification, '');
    assert.equal(classify(null).resultClassification, recordingAdequate ? 'normal' : '');
    for (const percent of [70, 100]) assert.equal(classify(percent).resultClassification, 'normal');
    for (const percent of [0, 69.9]) {
      const r = classify(percent);
      assert.equal(r.resultClassification, 'inconclusive');
      assert.equal(r.abnormalitySeverity, '');
      assert.equal(r.reportingCategory, 'indeterminate');
      assert.equal(r.followUpUrgency, 'recommended');
      assert.equal(r.recommendation, 'further-imaging');
      assert.match(r.recommendedAction, /repeat ambulatory/);
      assert.ok(r.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001'));
    }
  }

  const partial = {
    validReadingsPercent: 45, daytimeAverageDiastolic: null,
    twentyFourHourAverageSystolic: null, originatingRequestReference: ''
  };
  assert.equal(grade({ ...partial, daytimeAverageSystolic: 135 }).resultClassification, 'abnormal');
  const critical = grade({ ...partial, daytimeAverageSystolic: 150 });
  assert.equal(critical.resultClassification, 'critical');
  assert.equal(critical.followUpUrgency, 'critical-alert');
  for (const id of ['F-CRITICAL-RESULT-002', 'F-UNEXPECTED-FINDING-001', 'F-MISSING-MEASUREMENT-001']) {
    assert.ok(critical.flags.some((f) => f.flagId === id), id);
  }

  // Exercise the independent urgency axis with a major, non-critical interpretation.
  const urgent = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgent.followUpUrgency, 'urgent');
  assert.match(urgent.firedRules[0].ruleId, /URGENT/);
};

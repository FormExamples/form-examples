'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-negative-treadmill-low-risk-duke');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });
  const flag = (g, id) => g.flags.find((f) => f.flagId === 'F-' + id);
  function withheld(changes) {
    const g = grade(changes);
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, '');
    assert.equal(g.followUpUrgency, '');
    assert.equal(g.recommendation, '');
    assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
  }
  for (const blank of [undefined, null, '   ']) {
    for (const key of ['testType', 'protocol', 'impression']) withheld({ [key]: blank });
    withheld({ maximumHeartRateBpm: blank, percentPredictedHeartRate: blank,
      metsAchieved: blank, bloodPressureResponse: blank });
  }
  withheld({ maximumHeartRateBpm: 301, percentPredictedHeartRate: Infinity, metsAchieved: 31,
    bloodPressureResponse: 'unknown' });
  withheld({ testNegative: false });
  for (const dukeTreadmillScore of [-26, 16, '5', Infinity, NaN]) withheld({ dukeTreadmillScore });
  assert.equal(grade({ dukeTreadmillScore: -25 }).resultClassification, 'critical');
  assert.equal(grade({ dukeTreadmillScore: 15 }).resultClassification, 'normal');
  const noHaemo = { maximumHeartRateBpm: null, percentPredictedHeartRate: null, metsAchieved: null, bloodPressureResponse: '' };
  for (const maximumHeartRateBpm of [0, 150.5]) withheld({ ...noHaemo, maximumHeartRateBpm });
  for (const maximumHeartRateBpm of [1, 300]) assert.equal(grade({ ...noHaemo, maximumHeartRateBpm }).resultClassification, 'normal');
  for (const percentPredictedHeartRate of [0, 201]) withheld({ ...noHaemo, testType: 'stress-echo', percentPredictedHeartRate });
  assert.equal(grade({ ...noHaemo, testType: 'stress-echo', percentPredictedHeartRate: 1 }).resultClassification, 'normal');
  assert.equal(grade({ ...noHaemo, percentPredictedHeartRate: 1 }).resultClassification, 'inconclusive');
  assert.equal(grade({ ...noHaemo, percentPredictedHeartRate: 200 }).resultClassification, 'normal');
  withheld({ ...noHaemo, metsAchieved: 0 });
  for (const metsAchieved of [1, 30]) assert.equal(grade({ ...noHaemo, metsAchieved }).resultClassification, 'normal');
  assert.equal(grade({ percentPredictedHeartRate: 0 }).resultClassification, 'inconclusive');
  assert.equal(grade({ percentPredictedHeartRate: -1 }).resultClassification, 'normal');
  assert.equal(grade({ testNegative: false, ischaemicStChanges: true, metsAchieved: 0 }).resultClassification, 'critical');
  for (const metsAchieved of [-1, 6]) {
    assert.equal(grade({ testNegative: false, ischaemicStChanges: true, metsAchieved }).resultClassification, 'abnormal');
  }
  const optional = grade({ dukeTreadmillScore: undefined, clinicalHistory: null, comparisonWithPrevious: null });
  assert.equal(optional.resultClassification, 'normal');
  assert.equal(optional.reportingCategory, 'normal');
  assert.equal(optional.reportCompletenessPercent, 80);
  const limited = grade({ percentPredictedHeartRate: 84.9 });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.equal(limited.abnormalitySeverity, '');
  assert.equal(limited.reportingCategory, 'indeterminate');
  assert.equal(limited.recommendation, 'further-imaging');
  assert.equal(flag(limited, 'INADEQUATE-TECHNIQUE-001').priority, 'medium');
  assert.equal(grade({ percentPredictedHeartRate: 85 }).resultClassification, 'normal');
  const other = grade({ testType: 'dobutamine-stress-echo', percentPredictedHeartRate: 75, dukeTreadmillScore: null });
  assert.equal(other.resultClassification, 'normal');
  assert.ok(!flag(other, 'INADEQUATE-TECHNIQUE-001'));
  const conflict = grade({ testInconclusive: true });
  assert.equal(conflict.resultClassification, 'inconclusive');
  assert.match(flag(conflict, 'INCOMPLETE-REPORT-001').description, /Conflicting/);
  const unsupported = grade({ testNegative: false, testPositive: true, terminatedEarly: true,
    dukeTreadmillScore: undefined });
  assert.equal(unsupported.resultClassification, 'abnormal');
  assert.equal(unsupported.abnormalitySeverity, '');
  assert.equal(unsupported.recommendation, '');
  assert.ok(flag(unsupported, 'MISSING-MEASUREMENT-001'));
  for (const change of [{ testPositive: true, ischaemicStChanges: true },
    { dukeTreadmillScore: -11 }, { ischaemicStChanges: true, metsAchieved: 5 },
    { bloodPressureResponse: 'hypotensive' }]) {
    const g = grade({ ...change, percentPredictedHeartRate: 72, impression: null });
    assert.equal(g.resultClassification, 'critical');
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.equal(g.recommendation, 'urgent-review');
    assert.equal(flag(g, 'CRITICAL-RESULT-001').priority, 'high');
    assert.ok(flag(g, 'INCOMPLETE-REPORT-001'));
  }
  const urgent = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgent.followUpUrgency, 'urgent');
  assert.equal(urgent.firedRules[0].ruleId, 'R-FU-URGENT-01');
  const critical = engine.gradeFollowUp(state, 'critical', 'major');
  assert.equal(critical.followUpUrgency, 'critical-alert');
  assert.equal(critical.firedRules[0].ruleId, 'R-FU-CRITICAL-01');
};

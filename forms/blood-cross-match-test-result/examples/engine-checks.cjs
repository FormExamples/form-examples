'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-compatible-group-o-negative-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });
  const flag = (g, id) => g.flags.some((f) => f.flagId === 'F-' + id);
  for (const field of ['aboGroup', 'rhdGroup', 'antibodyScreenResult', 'crossmatchResult',
    'impression', 'component', 'unitsCrossmatched', 'unitsAvailable']) {
    for (const value of [null, undefined, ' ', 'unknown', -1, 1.5, 51]) {
      if (typeof value === 'number' && !field.startsWith('units')) continue;
      if (field === 'impression' && value === 'unknown') continue;
      const g = grade({ [field]: value });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.abnormalitySeverity, '', field);
      assert.equal(g.recommendation, '', field);
      assert.ok(flag(g, 'INCOMPLETE-REPORT-001'));
      if (field === 'unitsAvailable') assert.ok(flag(g, 'MISSING-MEASUREMENT-002'));
    }
  }
  assert.equal(grade({ component: 'none' }).resultClassification, '');
  assert.equal(grade({ unitsCrossmatched: 0 }).resultClassification, '');
  for (const unitsCrossmatched of [null, 0, 2]) {
    const g = grade({ unitsCrossmatched, unitsAvailable: 0 });
    assert.equal(g.reportingCategory, 'insufficient-units');
    assert.equal(g.followUpUrgency, 'recommended');
  }
  const electronic = { crossmatchResult: 'electronic-issue', unitsCrossmatched: null };
  assert.equal(grade(electronic).resultClassification, 'normal');
  assert.equal(grade({ ...electronic, unitsAvailable: null }).resultClassification, '');
  const untested = { requestType: 'group-and-save', crossmatchResult: 'not-performed',
    component: 'none', unitsCrossmatched: null, unitsAvailable: null };
  for (const g of [grade(untested), grade({ ...untested, unitsCrossmatched: 4, unitsAvailable: 0 })]) {
    assert.equal(g.resultClassification, 'normal');
    assert.equal(g.reportingCategory, 'group-and-screen-only');
    assert.match(g.recommendedAction, /no unit has been shown to be compatible/);
    assert.deepEqual(g.flags, []);
  }
  for (const requestType of ['crossmatch', 'emergency-issue']) {
    const g = grade({ ...untested, requestType });
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-testing');
    assert.ok(flag(g, 'INADEQUATE-TECHNIQUE-001'));
  }
  const special = grade({ ...untested, specialRequirements: 'Irradiated' });
  assert.equal(special.resultClassification, 'abnormal');
  assert.equal(special.abnormalitySeverity, 'minor');
  assert.equal(special.reportingCategory, 'special-requirement');
  const inconclusive = grade({ ...untested, aboGroup: '', impression: null });
  assert.equal(inconclusive.resultClassification, 'inconclusive');
  assert.equal(inconclusive.abnormalitySeverity, '');
  assert.equal(inconclusive.recommendation, 'further-testing');
  const abnormal = grade({ overallResultStatus: 'abnormal' });
  assert.equal(abnormal.resultClassification, 'abnormal');
  assert.equal(abnormal.abnormalitySeverity, '');
  assert.equal(abnormal.reportingCategory, 'reported-abnormal');
  assert.equal(abnormal.followUpUrgency, 'recommended');
  for (const [changes, category] of [
    [{ historicalGroupConcordant: false }, 'identity-safety-event'],
    [{ twoSampleRuleMet: false }, 'identity-safety-event'],
    [{ overallResultStatus: 'critical' }, 'reported-critical'],
    [{ antibodyScreenResult: 'positive' }, 'positive-antibody-screen'],
    [{ crossmatchResult: 'incompatible' }, 'incompatible']
  ]) {
    const g = grade({ ...changes, originatingRequestReference: '', impression: null });
    const finding = ['positive-antibody-screen', 'incompatible'].includes(category);
    assert.equal(g.resultClassification, finding ? 'abnormal' : 'critical');
    assert.equal(g.reportingCategory, category);
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.equal(g.recommendation, 'urgent-review');
    assert.ok(flag(g, 'CRITICAL-RESULT-001') && flag(g, 'CRITICAL-RESULT-002'));
    assert.ok(flag(g, 'DISCREPANCY-001') && flag(g, 'INCOMPLETE-REPORT-001'));
    assert.equal(flag(g, 'UNEXPECTED-FINDING-001'), finding);
    if (changes.antibodyScreenResult) assert.ok(flag(g, 'URGENT-REFERRAL-001'));
    if (changes.crossmatchResult) assert.ok(flag(g, 'ABNORMAL-ACTION-001'));
    assert.ok(!flag(grade({ ...changes, criticalResultCommunicated: true }), 'CRITICAL-RESULT-002'));
  }
  const combined = grade({ crossmatchResult: 'incompatible', antibodyScreenResult: 'positive',
    historicalGroupConcordant: false, overallResultStatus: 'normal' });
  assert.equal(combined.reportingCategory, 'identity-safety-event');
  for (const id of ['DISCREPANCY-001', 'ABNORMAL-ACTION-001', 'URGENT-REFERRAL-001']) {
    assert.ok(flag(combined, id), id);
  }
  const major = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(major.followUpUrgency, 'urgent');
  assert.equal(major.firedRules[0].ruleId, 'R-FU-URGENT-01');
};

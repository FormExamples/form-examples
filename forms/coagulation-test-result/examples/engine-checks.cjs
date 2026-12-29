'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-pre-operative-screen-complete');
  const grade = (change) => engine.calculateGrade({ ...state, ...change });
  const flag = (g, id) => g.flags.find((item) => item.flagId === id);
  const assays = ['prothrombinTimeSeconds', 'inr', 'activatedPartialThromboplastinTimeSeconds',
    'apttRatio', 'fibrinogenGL', 'dDimer', 'thrombinTimeSeconds', 'factorAssays'];
  const empty = Object.fromEntries(assays.map((key) => [key, undefined]));

  for (const key of assays) {
    const only = { ...empty, [key]: key === 'factorAssays' ? 'Factor VIII measured' : state[key] };
    assert.equal(grade(only).resultClassification, 'normal', key);
    for (const blank of ['', null, ' ', undefined]) {
      const result = grade({ ...only, [key]: blank });
      assert.equal(result.resultClassification, '', key);
      assert.equal(result.recommendation, '');
      assert.ok(flag(result, 'F-MISSING-RESULT-VALUE-001'));
    }
  }
  for (const key of ['findingsNarrative', 'impression', 'specimenCondition', 'overallResultStatus']) {
    for (const value of [null, undefined, '  ']) {
      const result = grade({ [key]: value, onAnticoagulant: true, anticoagulantAgent: null });
      assert.equal(result.abnormalitySeverity, '');
      assert.equal(result.followUpUrgency, '');
      assert.ok(flag(result, 'F-INCIDENTAL-FINDING-001'));
      assert.equal(flag(result, 'F-INCOMPLETE-REPORT-001').priority, 'medium');
    }
  }
  for (const invalid of [-1, 51, '0.4', NaN, Infinity]) {
    const result = grade({ fibrinogenGL: invalid });
    assert.equal(result.resultClassification, '');
    assert.match(flag(result, 'F-INCOMPLETE-REPORT-001').description, /fibrinogenGL/);
    assert.equal(grade({ fibrinogenGL: invalid, inr: 9 }).resultClassification, 'critical');
  }
  for (const specimenCondition of ['clotted', 'haemolysed', 'underfilled', 'insufficient']) {
    const result = grade({ specimenCondition });
    assert.equal(result.resultClassification, 'inconclusive');
    assert.equal(result.abnormalitySeverity, '');
    assert.equal(result.recommendation, 'further-testing');
    assert.equal(flag(result, 'F-SPECIMEN-QUALITY-001').priority, specimenCondition === 'insufficient' ? 'high' : 'medium');
    assert.equal(grade({ specimenCondition, inr: 8 }).abnormalitySeverity, 'moderate');
    assert.equal(grade({ specimenCondition, inr: 8.1 }).followUpUrgency, 'critical-alert');
  }
  for (const [key, normal, raised] of [
    ['prothrombinTimeSeconds', 14, 14.1], ['inr', 1.2, 1.21],
    ['activatedPartialThromboplastinTimeSeconds', 40, 40.1], ['apttRatio', 1.2, 1.21],
    ['fibrinogenGL', 2, 1.99], ['fibrinogenGL', 4, 4.1], ['dDimer', 499, 500],
    ['thrombinTimeSeconds', 20, 20.1]
  ]) {
    assert.equal(grade({ [key]: normal }).resultClassification, 'normal');
    const g = grade({ [key]: raised, findingsNarrative: null });
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.followUpUrgency, 'recommended');
  }
  for (const change of [{ prothrombinTimeSeconds: null }, { inr: 2 }, { dDimer: 500 }, { fibrinogenGL: 1.5 }]) {
    const g = grade({ apttRatio: 1.4, ...change });
    assert.equal(g.reportingCategory, 'abnormal-haemostasis');
    assert.ok(!flag(g, 'F-URGENT-REFERRAL-001'));
  }
  assert.equal(grade({ apttRatio: 1.4 }).reportingCategory, 'isolated-APTT-prolongation');
  for (const change of [{ prothrombinTimeSeconds: 15 }, { activatedPartialThromboplastinTimeSeconds: 41 }]) {
    const g = grade({ ...change, fibrinogenGL: 1.49, dDimer: 500, criticalResultCommunicated: true });
    assert.equal(g.reportingCategory, 'DIC-picture');
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.ok(flag(g, 'F-ABNORMAL-ACTION-001'));
    assert.ok(flag(g, 'F-CRITICAL-RESULT-001'));
    assert.ok(!flag(g, 'F-CRITICAL-RESULT-002'));
  }
  assert.equal(grade({ fibrinogenGL: 1 }).abnormalitySeverity, 'moderate');
  assert.equal(grade({ fibrinogenGL: 0 }).followUpUrgency, 'critical-alert');
  assert.equal(grade({ onAnticoagulant: true }).abnormalitySeverity, 'minor');
  assert.equal(grade({ onAnticoagulant: true, inr: 2 }).reportingCategory, 'anticoagulant-effect');
  assert.equal(grade({ overallResultStatus: 'critical' }).followUpUrgency, 'critical-alert');
  assert.equal(grade({ criticalValuePresent: true }).followUpUrgency, 'critical-alert');
  assert.equal(engine.gradeFollowUp(state, 'abnormal', 'major').followUpUrgency, 'urgent');
};

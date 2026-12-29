'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'hpv-negative-routine-recall');
  function grade(changes) {
    const data = structuredClone(state);
    for (const [key, value] of Object.entries(changes)) {
      Object.values(data).find((section) => Object.hasOwn(section, key))[key] = value;
    }
    const result = engine.calculateGrade(data);
    const flags = result.flaggedIssues ?? engine.detectFlaggedIssues(data, result);
    assert.equal(result.firedRules.length, 1);
    assert.equal(result.firedRules[0].managementAction, result.managementAction);
    return { ...result, flags: Object.fromEntries(flags.map((f) => [f.id, f])) };
  }
  function withheld(changes, reason) {
    const result = grade(changes);
    assert.equal(result.status, 'incomplete');
    assert.equal(result.resultClass, 'pending');
    assert.equal(result.managementAction, 'awaiting-result');
    assert.match(result.flags['F-INCOMPLETE-001'].description, reason);
    return result.flags;
  }
  const positive = { hpvResult: 'positive', cytologyGrade: 'negative' };
  for (const age of [null, undefined, '', -1, 121, NaN, 25.5, '32']) {
    assert.ok(!withheld({ age }, /age/)['F-AGE-OUTSIDE-RANGE-001']);
  }
  for (const age of [24, 65]) {
    const result = grade({ age });
    assert.equal(result.managementAction, 'cease-screening');
    assert.equal(result.flags['F-AGE-OUTSIDE-RANGE-001'].priority, 'medium');
  }
  for (const age of [25, 64]) assert.equal(grade({ age }).managementAction, 'routine-recall');
  assert.equal(grade({ age: null, previouslyCeased: 'yes' }).managementAction, 'cease-screening');
  for (const fields of [{}, positive]) {
    for (const blank of ['', null, undefined, 'unknown']) {
      withheld({ ...fields, previouslyCeased: blank }, /cessation/);
      withheld({ ...fields, symptomatic: blank }, /symptom/);
      withheld({ ...fields, sampleAdequacy: blank }, /adequacy/);
      withheld({ ...fields, consentGiven: blank }, /consent/);
    }
    const flags = withheld({ ...fields, consentGiven: 'no', symptomatic: 'yes' }, /symptoms/);
    assert.equal(flags['F-MISSING-CONSENT-001'].priority, 'high');
    assert.equal(flags['F-SYMPTOMATIC-REFER-REGARDLESS-001'].priority, 'high');
    if (fields.hpvResult) assert.ok(flags['F-POSITIVE-REVIEW-001']);
  }
  withheld({ hpvResult: 'not-tested' }, /hrHPV/);
  const inadequate = grade({ sampleAdequacy: 'inadequate', hpvResult: '' });
  assert.equal(inadequate.managementAction, 'repeat-sample-3-months');
  assert.equal(inadequate.flags['F-INADEQUATE-SAMPLE-001'].priority, 'medium');
  const awaiting = grade({ hpvResult: 'positive' });
  assert.equal(awaiting.managementAction, 'awaiting-cytology');
  assert.ok(awaiting.flags['F-CYTOLOGY-OUTSTANDING-001']);
  for (const cytologyGrade of ['borderline', 'low-grade', 'high-grade']) {
    const result = grade({ hpvResult: 'positive', cytologyGrade, age: null });
    assert.equal(result.status, 'incomplete');
    assert.equal(result.managementAction, cytologyGrade === 'high-grade' ? 'urgent-colposcopy-referral' : 'colposcopy-referral');
    assert.ok(withheld({ cytologyGrade }, /reconcile/)['F-CONFLICTING-RESULTS-001']);
  }
  for (const change of [{ previouslyCeased: 'yes' }, { sampleAdequacy: 'inadequate' }]) {
    const flags = withheld({ ...change, hpvResult: 'positive', cytologyGrade: 'high-grade' }, /reconcile/);
    assert.equal(flags['F-URGENT-COLPOSCOPY-001'].priority, 'high');
  }
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-');
  assert.ok(!grade({ screenDueDate: today }).flags['F-PATIENT-OVERDUE-001']);
  for (const screenDueDate of ['bad', '2001-02-29', '2999-01-01']) {
    assert.ok(!grade({ screenDueDate }).flags['F-PATIENT-OVERDUE-001']);
  }
  assert.ok(grade({ screenDueDate: '2000-02-29' }).flags['F-PATIENT-OVERDUE-001']);
  assert.ok(grade({ overdue: 'yes' }).flags['F-PATIENT-OVERDUE-001']);
};

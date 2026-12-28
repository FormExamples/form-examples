'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'low-risk-24-month');
  const grade = (data) => {
    const result = engine.calculateGrade(data);
    const flags = result.flaggedIssues ?? engine.detectFlaggedIssues(data, result);
    return { ...result, flags: flags.map((f) => [f.id, f.priority]) };
  };

  for (const side of ['rightEye', 'leftEye']) {
    const data = structuredClone(state);
    assert.equal(grade(data).anyUngradable, false);
    for (const field of ['retinopathy', 'maculopathy', 'ungradable']) {
      for (const value of [null, undefined, 'unknown']) {
        const imported = structuredClone(state);
        imported[side][field] = value;
        const result = grade(imported);
        assert.equal(result.status, 'incomplete');
        assert.equal(result.recallPathway, '');
        assert.equal(result.recallIntervalMonths, null);
      }
    }
    data[side].ungradable = '';
    const incomplete = ['F-INCOMPLETE-001', 'low'];
    for (const [r, m, pathway, referral, provisional, flag, priority] of [
      ['R0', 'M0', '', '', false],
      ['R1', 'M0', '', '', false],
      ['R2', 'M0', 'surveillance-6-month', '', true, 'F-PRE-PROLIFERATIVE-001', 'medium'],
      ['R3S', 'M0', 'refer-hes', 'hes-routine', true, 'F-STABLE-PROLIFERATIVE-001', 'high'],
      ['R0', 'M1', 'refer-hes', 'hes-routine', true, 'F-MACULOPATHY-001', 'high'],
      ['R3A', 'M0', 'refer-hes-urgent', 'hes-urgent', false, 'F-ACTIVE-PROLIFERATIVE-001', 'high'],
    ]) {
      Object.assign(data[side], { retinopathy: r, maculopathy: m });
      const g = grade(data);
      assert.equal(g.anyUngradable, '');
      assert.equal(g.status, 'incomplete');
      assert.equal(g.recallPathway, pathway);
      assert.equal(g.recallIntervalMonths, r === 'R2' ? 6 : null);
      assert.equal(g.referral, referral);
      assert.equal(g.provisional, provisional);
      assert.deepEqual(g.flags, flag ? [[flag, priority], incomplete] : [incomplete]);
    }

    Object.assign(data[side], { retinopathy: '', maculopathy: '', ungradable: 'yes' });
    const g = grade(data);
    assert.equal(g.status, 'complete');
    assert.equal(g.anyUngradable, true);
    assert.equal(g.recallPathway, 'refer-slit-lamp');
    assert.deepEqual(g.flags, [['F-UNGRADABLE-001', 'medium']]);
    data[side === 'rightEye' ? 'leftEye' : 'rightEye'].ungradable = '';
    const partial = grade(data);
    assert.equal(partial.anyUngradable, true);
    assert.equal(partial.provisional, true);
    assert.deepEqual(partial.flags, [['F-UNGRADABLE-001', 'medium'], incomplete]);
  }

  const data = structuredClone(state);
  data.identification.previousScreenResult = 'background';
  data.identification.previousScreenDate = '2025-02-15';
  data.context.gradedAt = '2026-02-15';
  assert.deepEqual(grade(data).flags, []);
  data.context.gradedAt = '2026-03-15';
  data.identification.ageBand = 'under-12';
  assert.deepEqual(grade(data).flags, [
    ['F-PATIENT-OVERDUE-001', 'medium'], ['F-ELIGIBILITY-001', 'low'],
  ]);
};

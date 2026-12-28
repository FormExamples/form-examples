'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'satisfactory-complete');
  const complete = structuredClone(state);
  complete.identification.sex = 'male';
  complete.testes = { testisRight: 'descended', testisLeft: 'descended' };
  complete.heart.oxygenSaturationPreductal = complete.heart.oxygenSaturationPostductal = null;
  const grade = (data) => {
    const result = engine.calculateNipeGrade(data);
    const flags = result.flaggedIssues ?? engine.detectFlaggedIssues(data, result);
    return { ...result, flags };
  };
  assert.equal(grade(complete).overallOutcome, 'satisfactory');
  assert.equal(grade(complete).completenessPercent, 100);

  for (const [section, component, fields] of [
    ['eyes', 'eyes', ['eyesRedReflexRight', 'eyesRedReflexLeft', 'eyesAppearance']],
    ['heart', 'heart', ['heartMurmur', 'femoralPulsesRight', 'femoralPulsesLeft', 'centralCyanosis']],
    ['hips', 'hips', ['barlowTest', 'ortolaniTest', 'hipAbduction']],
    ['riskFactors', 'hips', ['breechPresentation', 'familyHistoryHipProblems']],
    ['testes', 'testes', ['testisRight', 'testisLeft']],
    ['identification', 'testes', ['sex']],
  ]) {
    for (const field of fields) {
      for (const value of section === component ? ['', 'not-examined'] : ['']) {
        const data = structuredClone(complete);
        data[section][field] = value;
        const r = grade(data);
        assert.deepEqual([r[component + 'Result'], r.overallOutcome, r.completeness, r.completenessPercent],
          ['not-examined', 'incomplete', 'incomplete', 75], field);
        const flag = r.flags.find((f) => f.id === 'F-COMPONENT-NOT-EXAMINED-001');
        assert.ok(flag?.description.includes(component), field);
      }
    }
  }

  // A referral and missing observations can belong to the same component.
  const partial = structuredClone(state);
  partial.heart.femoralPulsesRight = 'weak';
  partial.heart.femoralPulsesLeft = '';
  const r = grade(partial);
  assert.deepEqual([r.heartResult, r.overallOutcome, r.completeness, r.completenessPercent],
    ['refer', 'refer', 'incomplete', 67]);
  assert.equal(r.referrals[0].urgency, 'same-day');
  assert.deepEqual(r.flags.map((f) => f.id), ['F-FEMORAL-PULSES-001', 'F-COMPONENT-NOT-EXAMINED-001']);
};

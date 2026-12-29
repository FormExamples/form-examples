'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'low-risk-social-drinker-no-drug-use');
  const grade = engine.calculateSubstanceGrade;
  for (const blank of ['', null, undefined]) {
    for (const [group, field, score] of [
      ['alcoholUseAudit', 'auditQ10Concern', 'auditScore'],
      ['drugUseDast', 'dastQ1NonMedicalUse', 'dastScore'],
      ['withdrawalAssessment', 'seizureHistory'],
      ['mentalHealthComorbidities', 'depressionSeverity']
    ]) {
      const data = structuredClone(state);
      if (field === 'depressionSeverity') data[group].depression = 'yes';
      data[group][field] = blank;
      const result = grade(data);
      assert.equal(result.overallRisk, '', field);
      if (score) assert.equal(result[score], null, field);
    }
  }

  for (const history of ['no', 'yes', '']) {
    const data = structuredClone(state);
    const mh = data.mentalHealthComorbidities;
    mh.suicidalIdeation = history;
    for (const blank of ['', null, undefined]) {
      mh.suicidalIdeationCurrent = blank;
      const g = grade(data);
      assert.equal(g.overallRisk, '');
      assert.equal(g.auditScore, 4);
      assert.equal(g.dastScore, 0);
      assert.match(g.additionalFlags[0].message, /current suicidal ideation/);
    }
    mh.suicidalIdeationCurrent = 'yes';
    const raised = grade(data);
    assert.equal(raised.overallRisk, 'critical');
    assert.equal(raised.overallRiskProvisional, false);
    assert.ok(raised.firedRules.some((r) => r.id === 'MH-001' && r.grade === 4));
    assert.deepEqual(raised.additionalFlags.map((f) => [f.id, f.priority]), [['FLAG-SI-001', 'high']]);
    mh.suicidalIdeationCurrent = 'no';
    assert.equal(grade(data).overallRisk, 'low');
  }

  for (const [section, changes, band, rule, flag, priority] of [
    ['withdrawalAssessment', { deliriumTremensHistory: 'yes' }, 'critical', 'WD-003', 'WD-003', 'high'],
    ['socialLegalImpact', { childrenSafeguardingConcerns: 'yes' }, 'critical', 'SL-002', 'SG-001', 'high'],
    ['socialLegalImpact', { domesticViolence: 'yes' }, 'high', 'SL-003', 'DV-001', 'high'],
    ['mentalHealthComorbidities', { psychosis: 'yes' }, 'high', 'MH-004', 'MH-001', 'medium'],
    ['physicalHealthImpact', { liverDisease: 'yes', liverDiseaseType: 'cirrhosis' }, 'high', 'PH-002', 'LIVER-001', 'medium'],
    ['mentalHealthComorbidities', { ptsd: 'yes' }, 'moderate', 'MH-006'],
  ]) {
    const data = structuredClone(state);
    Object.assign(data[section], changes);
    data.mentalHealthComorbidities.suicidalIdeationCurrent = '';
    const g = grade(data);
    assert.equal(g.overallRisk, band);
    assert.equal(g.overallRiskProvisional, band !== 'critical');
    assert.ok(g.firedRules.some((r) => r.id === rule));
    assert.deepEqual(g.additionalFlags.map((f) => [f.id, f.priority]), [
      ...(flag ? [['FLAG-' + flag, priority]] : []), ['FLAG-INCOMPLETE-001', 'medium'],
    ]);
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'routine-well-child-young-child-normal');
  const grade = engine.gradePews;
  for (const [field, other, trigger, label] of [
    ['parentConcern', 'nurseConcern', 'NURSE', 'parent / carer concern'],
    ['nurseConcern', 'parentConcern', 'PARENT', 'nurse / staff concern'],
  ]) {
    const data = structuredClone(state);
    data.concern[field] = '';
    const incomplete = grade(data);
    assert.equal(incomplete.monitoringFrequency, 'Incomplete');
    assert.deepEqual(incomplete.firedRules, []);
    assert.ok(incomplete.flaggedIssues[0].description.includes(label));
    data.concern[other] = 'yes';
    const raised = grade(data);
    assert.equal(raised.complete, false);
    assert.equal(raised.aggregateScore, 0);
    assert.equal(raised.escalationBand, 'medium');
    assert.deepEqual(raised.firedTriggers.map((t) => t.id), ['T-' + trigger + '-CONCERN']);
    assert.deepEqual(raised.flaggedIssues.map((f) => [f.id, f.priority]), [
      ['F-' + trigger + '-CONCERN-001', 'high'], ['F-INCOMPLETE-001', 'low'],
    ]);
    data.respiratory.respiratoryEffort = 'moderate';
    const trend = grade(data).flaggedIssues.find((f) => f.id === 'F-DETERIORATING-TREND-001');
    assert.doesNotMatch(trend.description + trend.suggestedAction, /low escalation|hourly/);
  }

  // One abnormal observation at a time, including the edges of each saturation band.
  for (const [section, field, values] of [
    ['respiratory', 'respiratoryRate', [[19, 1], [20, 0], [40, 0], [41, 1], [51, 2], [61, 3]]],
    ['respiratory', 'respiratoryEffort', [['mild', 1], ['moderate', 2], ['severe', 3]]],
    ['respiratory', 'oxygenSaturation', [[96, 0], [95, 1], [94, 1], [93, 2], [92, 2], [91, 3]]],
    ['respiratory', 'supplementalOxygen', [['low-flow', 1], ['high-flow', 3]]],
    ['cardiovascular', 'heartRate', [[59, 3], [60, 2], [89, 1], [90, 0], [140, 0], [141, 1]]],
    ['cardiovascular', 'capillaryRefill', [['2-3s', 1], ['3-4s', 2], ['over-4s', 3]]],
    ['behaviour', 'consciousness', [['voice', 1], ['pain', 2], ['unresponsive', 3]]],
  ]) {
    for (const [value, points] of values) {
      const data = structuredClone(state);
      data[section][field] = value;
      const g = grade(data);
      assert.equal(g.subscores[field], points, field + ' ' + value);
      assert.equal(g.aggregateScore, points);
      assert.equal(g.escalationBand, ['routine', 'routine', 'low', 'medium'][points]);
      assert.equal(g.singleParameterTrigger, points === 3);
      if (points === 3) {
        assert.doesNotMatch(JSON.stringify(g.flaggedIssues), /low escalation|hourly/);
        data.concern.parentConcern = '';
        assert.equal(grade(data).escalationBand, 'medium');
        assert.equal(grade(data).complete, false);
      }
    }
  }
};

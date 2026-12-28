'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'negative-routine-recall');
  const grade = (data) => {
    const g = engine.gradeFit(data);
    const flags = g.flaggedIssues ?? engine.detectFlaggedIssues(data, g);
    return { ...g, flags };
  };
  for (const [section, field, label] of [
    ['kit', 'kitReturned', 'kit return'],
    ['kit', 'sampleAdequacy', 'sample adequacy'],
    ['symptoms', 'redFlagSymptoms', 'red-flag symptoms'],
  ]) {
    for (const blank of ['', null, 'unknown']) {
      const data = structuredClone(state);
      data[section][field] = blank;
      const g = grade(data);
      assert.deepEqual([g.status, g.resultClass, g.managementAction], ['incomplete', '', '']);
      assert.ok(g.flags[0].description.includes(label));
      assert.deepEqual(g.firedRules.map((r) => r.id), ['R-CLASSIFY-INCOMPLETE-01']);
      data.result.faecalHaemoglobinUgG = 120;
      const raised = grade(data);
      assert.equal(raised.status, 'incomplete');
      assert.equal(raised.managementAction, 'refer-colonoscopy');
      assert.deepEqual(raised.flags.map((f) => [f.id, f.priority]), [
        ['F-POSITIVE-COLONOSCOPY-001', 'high'], ['F-INCOMPLETE-001', 'low'],
      ]);
    }
  }

  const data = structuredClone(state);
  for (const value of [null, '', -1, NaN, Infinity]) {
    data.result.faecalHaemoglobinUgG = value;
    const g = grade(data);
    assert.equal(g.resultClass, '');
    assert.equal(g.managementAction, 'repeat-kit');
    assert.match(g.flags[0].description, /faecal haemoglobin/);
  }
  data.result.thresholdApplied = null;
  data.result.faecalHaemoglobinUgG = 119;
  assert.equal(grade(data).managementAction, 'routine-recall');
  data.symptoms.redFlagSymptoms = 'yes';
  for (const adequacy of ['adequate', '', 'expired']) {
    data.kit.sampleAdequacy = adequacy;
    const g = grade(data);
    assert.equal(g.symptomaticPathway, true);
    assert.equal(g.flags[0].id, 'F-SYMPTOMATIC-SUSPECTED-CANCER-001');
    assert.doesNotMatch(JSON.stringify(g), /routine/i);
  }
  data.kit.sampleAdequacy = '';
  data.kit.kitReturned = 'no';
  data.result.faecalHaemoglobinUgG = null;
  const absent = grade(data);
  assert.equal(absent.status, 'complete');
  assert.equal(absent.managementAction, 'repeat-kit');
  assert.deepEqual(absent.flags.map((f) => f.id), ['F-SYMPTOMATIC-SUSPECTED-CANCER-001', 'F-NON-RETURN-001']);
};

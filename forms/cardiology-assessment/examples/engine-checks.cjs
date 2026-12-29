'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'low-stable-angina');
  function grade(changes) {
    const data = structuredClone(state);
    for (const [section, answers] of Object.entries(changes)) Object.assign(data[section], answers);
    const result = engine.calculateCardioGrade(data);
    const flags = result.additionalFlags ?? engine.detectAdditionalFlags(data);
    return { ...result, flags: Object.fromEntries(flags.map((f) => [f.id, f.priority])) };
  }
  const fired = (g, id) => g.firedRules.some((rule) => rule.id === id);
  function withheld(changes) {
    const g = grade(changes);
    assert.equal(g.overallRisk, '', JSON.stringify(changes));
    assert.equal(g.complete, false);
    assert.equal(g.flags['FLAG-INCOMPLETE-001'], 'low');
  }

  for (const blank of [undefined, null, '  ', 'unknown']) {
    withheld({ chestPainAngina: { ccsClass: blank } });
    withheld({ riskFactors: { diabetes: blank } });
    withheld({ socialFunctional: { exerciseTolerance: blank, estimatedMETs: 7 } });
    withheld({ heartFailureSymptoms: { dyspnoea: 'yes', nyhaClass: blank } });
    withheld({ diagnosticResults: { echoPerformed: 'yes', echoLVEF: blank } });
    withheld({ diagnosticResults: { stressTestPerformed: 'yes', stressTestResult: blank } });
  }
  for (const dateOfBirth of ['1999-02-29', '2000-13-01', '2999-01-01', undefined]) {
    withheld({ demographics: { dateOfBirth } });
  }
  assert.equal(grade({ demographics: { dateOfBirth: '1940-02-29' } }).overallRisk, 'moderate');
  withheld({ demographics: { bmi: 22, weight: 63, height: null }, riskFactors: { obesity: '' } });
  assert.equal(grade({ demographics: { weight: 62, height: 165, bmi: 40 }, riskFactors: { obesity: '' } }).overallRisk, 'low');
  const raised = grade({ demographics: { weight: 110, height: 165, bmi: 20 } });
  assert.ok(fired(raised, 'RF-006'));
  assert.equal(raised.overallRisk, 'moderate');
  for (const [exerciseTolerance, expected] of [
    ['unable', 'high'], ['light-housework', 'high'], ['climb-stairs', 'low'], ['vigorous-exercise', 'low']
  ]) {
    const g = grade({ socialFunctional: { exerciseTolerance, estimatedMETs: 7 } });
    assert.equal(g.overallRisk, expected);
    assert.equal(fired(g, 'FC-001'), expected === 'high');
    assert.equal(g.flags['FLAG-FC-001'], expected === 'high' ? 'medium' : undefined);
  }
  for (const recentMIWeeks of [0, 11, 12, 26, 27, -1, 1.5, undefined, null]) {
    const g = grade({ cardiacHistory: { previousMI: 'yes', recentMI: 'yes', recentMIWeeks } });
    const valid = [0, 11, 12, 26].includes(recentMIWeeks);
    const recent = valid && recentMIWeeks < 12;
    assert.equal(g.overallRisk, recent ? 'critical' : 'moderate');
    assert.equal(g.provisional, !valid);
    assert.equal(fired(g, 'CH-001'), !recent);
    assert.equal(fired(g, 'CH-002'), recent);
  }
  for (const previousMI of [null, 'no']) {
    const g = grade({ cardiacHistory: { previousMI, recentMI: 'yes', recentMIWeeks: 15 } });
    assert.equal(g.overallRisk, 'moderate');
    assert.ok(g.provisional);
  }
  for (const echoLVEF of [4, 81, Infinity, NaN]) withheld({ diagnosticResults: { echoPerformed: 'yes', echoLVEF } });
  for (const [echoLVEF, expected] of [[24, 'critical'], [25, 'high'], [39, 'high'], [40, 'low']]) {
    const g = grade({ diagnosticResults: { echoPerformed: 'yes', echoLVEF } });
    assert.equal(g.overallRisk, expected);
    assert.equal(g.flags['FLAG-LVEF-001'], echoLVEF < 25 ? 'high' : undefined);
  }
  const partial = grade({ diagnosticResults: { echoPerformed: null, echoLVEF: 22,
    stressTestPerformed: '', stressTestResult: 'abnormal' } });
  assert.ok(partial.provisional && fired(partial, 'DX-003') && fired(partial, 'DX-004'));
  assert.equal(partial.flags['FLAG-STRESS-001'], 'high');
  const optional = grade({ riskFactors: { hyperlipidaemia: '', familyHistory: '' },
    diagnosticResults: { echoLVEF: 22, stressTestResult: 'abnormal' }, allergies: { allergies: null } });
  assert.equal(optional.overallRisk, 'low');
  const combined = grade({
    heartFailureSymptoms: { nyhaClass: '4', dyspnoea: 'yes' },
    currentMedications: { anticoagulants: 'yes', antiplatelets: 'yes' },
    cardiacHistory: { cardiomyopathy: 'yes' },
    arrhythmiaConduction: { pacemaker: 'yes', syncope: 'yes', atrialFibrillation: 'yes', afType: 'paroxysmal' },
    allergies: { contrastAllergy: 'yes', allergies: [{ allergen: 'Example', severity: 'anaphylaxis' }] }
  });
  assert.equal(combined.overallRisk, 'critical');
  assert.ok(fired(combined, 'AR-001'));
  for (const id of ['HF-001', 'SYNCOPE-001', 'ALLERGY-ANAPH-0']) assert.equal(combined.flags['FLAG-' + id], 'high');
  for (const code of ['PACER', 'ANTICOAG', 'ANTIPLATELET', 'CONTRAST', 'ALLERGY', 'AF', 'CM']) {
    assert.equal(combined.flags['FLAG-' + code + '-001'], 'medium', code);
  }
};

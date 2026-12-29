'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'no-restriction-low');
  function grade(changes) {
    const data = structuredClone(state);
    for (const [section, answers] of Object.entries(changes)) Object.assign(data[section], answers);
    return engine.calculateMECGrade(data);
  }
  function flags(g, ...codes) {
    for (const code of codes) assert.ok(g.additionalFlags.some((f) => f.id === 'FLAG-' + code + '-001'), code);
  }
  function rule(g, code) {
    assert.ok(g.firedRules.some((r) => r.id.startsWith('MEC-' + code + '-')), code);
  }

  for (const blank of [null, undefined, '  ']) {
    for (const changes of [
      { medicalHistory: { breastCancer: blank } },
      { cardiovascularRisk: { systolicBP: blank } },
      { demographics: { weight: blank, bmi: 22 } },
      { demographics: { height: blank, bmi: 39 } }
    ]) {
      const g = grade(changes);
      assert.equal(g.overallRisk, '');
      assert.equal(g.methodMEC.coc, null);
      flags(g, 'INCOMPLETE');
    }
  }
  for (const dateOfBirth of ['2001-02-29', '2001-13-03', '2999-12-31', null]) {
    assert.equal(grade({ demographics: { dateOfBirth } }).overallRisk, '');
  }
  const healthy = grade({ demographics: { bmi: 40 } });
  assert.equal(healthy.overallRisk, 'low');
  assert.deepEqual(healthy.additionalFlags, []);
  const raised = grade({ demographics: { weight: 110, height: 165, bmi: 20 } });
  assert.equal(raised.methodMEC.coc, 3);
  flags(raised, 'BMI');
  for (const bp of [{ systolicBP: 160, diastolicBP: null }, { systolicBP: null, diastolicBP: 100 }]) {
    const g = grade({ cardiovascularRisk: bp });
    assert.equal(g.methodMEC.coc, 4);
    assert.equal(g.methodStatus.coc, 'final');
    flags(g, 'BP', 'INCOMPLETE');
  }
  const smoker = grade({ demographics: { dateOfBirth: '' },
    lifestyleAssessment: { smoking: '', ageOver35Smoker: 'yes', cigarettesPerDay: 15 } });
  assert.equal(smoker.methodMEC.coc, 4);
  flags(smoker, 'SMOKE');
  rule(grade({ demographics: { dateOfBirth: '1970-01-01' },
    lifestyleAssessment: { smoking: 'ex-smoker' } }), 'SMK35EX');

  const risks = grade({
    cardiovascularRisk: { ischaemicHeartDisease: 'yes', strokeHistory: 'yes',
      valvularHeartDisease: 'yes', valvularComplications: 'yes' },
    thromboembolismRisk: { previousDVT: 'yes', previousPE: 'yes', knownThrombophilia: 'yes' },
    medicalHistory: { breastCancer: 'current', sle: 'yes', sleAntiphospholipid: 'yes',
      diabetes: 'type-2', diabetesComplications: 'yes', sti: 'yes', pid: 'yes' },
    currentMedications: { enzymeInducingDrugs: 'yes', herbalRemedies: 'yes', drugAllergies: 'yes' },
    menstrualHistory: { postcoitalBleeding: 'yes' }
  });
  flags(risks, 'DVT', 'PE', 'THROMBO', 'IHD', 'STROKE', 'BRCA', 'SLE', 'ENZYME', 'HERBAL',
    'ALLERGY', 'STI', 'PID', 'PCB');
  for (const code of ['VALVECOMP', 'DIABVASC', 'SLEAPL']) rule(risks, code);
  flags(grade({ currentMedications: { antiepileptics: 'yes' } }), 'INTERACT');
  const pending = grade({ medicalHistory: { sle: 'yes', diabetes: 'type-2' } });
  rule(pending, 'DIAB');
  rule(pending, 'SLE');
  assert.equal(pending.methodStatus.coc, 'at-least');
  for (const [immobilityRisk, code] of [['yes', 'SURGIMM'], ['no', 'SURG']]) {
    rule(grade({ thromboembolismRisk: { recentMajorSurgery: 'yes', immobilityRisk } }), code);
  }
  for (const [breastfeeding, postpartumWeeks, code] of [
    ['yes', 2, 'BF6W'], ['yes', 7, 'BF6M'], ['no', 2, 'PP3W'], ['no', 5, 'PP6W']
  ]) {
    const g = grade({ contraceptivePreferences: { breastfeeding, postpartumWeeks } });
    rule(g, code);
    if (postpartumWeeks < 4) rule(g, 'PPIUD');
    if (code === 'BF6W') flags(g, 'BF');
  }
  for (const breastfeeding of ['yes', '']) {
    const g = grade({ contraceptivePreferences: { breastfeeding, postpartumWeeks: null } });
    assert.equal(g.methodMEC.iud, null);
    assert.equal(g.methodMEC.coc, null);
  }
};

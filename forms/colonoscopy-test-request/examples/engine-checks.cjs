'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'routine-polyp-surveillance-colonoscopy-low-risk-complete');
  function grade(changes) {
    const data = structuredClone(state);
    for (const [key, value] of Object.entries(changes)) {
      Object.values(data).find((section) => Object.hasOwn(section, key))[key] = value;
    }
    return engine.calculateGrade(data);
  }
  const rule = (g, id) => g.firedRules.some((item) => item.ruleId === id);
  const flag = (g, id) => g.flags.find((item) => item.flagId === id);
  for (const [score, band] of [[3, 'usually-not-appropriate'], [4, 'may-be-appropriate'], [7, 'usually-appropriate']]) {
    assert.equal(engine.appropriatenessBand(score), band);
  }
  for (const [indication, procedure, score] of [
    ['polyp-surveillance', 'colonoscopy', 8], ['polyp-surveillance', 'ct-colonography', 5],
    ['other', 'colonoscopy', 5], ['ibd-diagnosis', 'ct-colonography', 2]
  ]) {
    const result = grade({ primaryIndication: indication, procedure });
    assert.equal(result.appropriatenessScore, score);
    if (score === 2) assert.equal(result.recommendation, 'query-referrer');
  }
  for (const change of [
    { clinicalQuestion: '  ' }, { primaryIndication: undefined }, { primaryIndication: 'unknown' },
    { procedure: '' }, { asaGrade: 'VI' }, { urgency: 'unknown' }, { dateOfBirth: '2001-02-29' },
    { referralDate: '2025-13-01' }, { familyName: ' ' }, { clinicianName: null }, { setting: '' },
    { anaemia: undefined }, { takingAnticoagulant: null }, { fitForBowelPrep: null },
    { chronicKidneyDisease: undefined }, { egfrMlMin: -1 }, { egfrMlMin: NaN }
  ]) {
    const result = grade(change);
    assert.equal(result.triageTier, '', JSON.stringify(change));
    assert.equal(result.riskBand, '');
    assert.equal(result.recommendation, 'query-referrer');
    assert.ok(flag(result, 'F-INCOMPLETE-REQUEST-001'));
    assert.ok(!rule(result, 'R-RISK-LOW'));
  }
  for (const fitResultUgG of [-1, ' ', NaN, Infinity, null]) {
    const result = grade({ fitResultUgG, primaryIndication: 'change-in-bowel-habit' });
    assert.ok(flag(result, 'F-MISSING-FIT-001'));
    assert.equal(result.triageTier, '');
  }
  for (const fitResultUgG of [0, 9.9, 10]) {
    assert.equal(grade({ fitResultUgG }).triageTier, fitResultUgG < 10 ? 'routine' : 'two-week-wait');
  }
  for (const change of [{ abdominalMass: true }, { primaryIndication: 'abdominal-mass' },
    { anaemia: true, weightLoss: true }, { primaryIndication: 'iron-deficiency-anaemia', weightLoss: true }, { rectalBleeding: true, anaemia: true },
    { primaryIndication: 'positive-fit', fitResultUgG: null }, { fitResultUgG: 10 }]) {
    const result = grade({ ...change, urgency: '' });
    assert.equal(result.triageTier, 'two-week-wait');
    assert.ok(result.twoWeekWaitEligible);
    assert.equal(flag(result, 'F-SUSPECTED-CANCER-2WW-001').priority, 'high');
  }
  const conflict = grade({ primaryIndication: 'positive-fit', fitResultUgG: 2 });
  assert.equal(conflict.triageTier, 'two-week-wait');
  assert.equal(conflict.recommendation, 'query-referrer');
  const emergency = grade({ setting: 'emergency', primaryIndication: 'rectal-bleeding', fitResultUgG: 15, abdominalMass: true });
  assert.equal(emergency.triageTier, 'emergency');
  assert.ok(emergency.twoWeekWaitEligible);
  assert.equal(grade({ urgency: 'urgent', asaGrade: '' }).triageTier, 'urgent');
  assert.equal(grade({ primaryIndication: 'rectal-bleeding', rectalBleeding: true }).triageTier, 'routine');

  for (const change of [{ fitForBowelPrep: false }, { asaGrade: 'IV' }, { asaGrade: 'V' }, { takingAnticoagulant: true }]) {
    const g = grade({ ...change, clinicalQuestion: '' });
    assert.equal(g.riskBand, 'high');
    assert.equal(g.recommendation, 'redirect');
  }
  for (const change of [{ asaGrade: 'III' }, { chronicKidneyDisease: true }, { egfrMlMin: 29 }, { takingAntiplatelet: true }]) {
    assert.equal(grade(change).riskBand, 'moderate');
  }
  for (const egfrMlMin of [30, null]) assert.equal(grade({ egfrMlMin }).riskBand, 'low');
  const both = grade({ takingAnticoagulant: true, anticoagulantAgent: 'warfarin',
    takingAntiplatelet: true, antiplateletAgent: 'aspirin' });
  assert.equal(both.riskBand, 'high');
  assert.match(both.anticoagulantAction, /warfarin, aspirin/);
  assert.doesNotMatch(both.anticoagulantAction, /bridge|stop|omit/i);
  assert.ok(rule(both, 'R-RISK-ANTICOAG') && rule(both, 'R-RISK-ANTIPLATELET'));
};

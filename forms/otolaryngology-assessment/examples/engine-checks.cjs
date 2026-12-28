'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'normal-range');
  const check = flagCases(engine.detectAdditionalFlags, state);
  for (const [section, fields] of Object.entries({
    pastEntHistory: { headNeckCancer: 'high:HX-001', headNeckRadiotherapy: 'medium:HX-002',
      smoking: 'medium:SOC-001', alcohol: 'low:SOC-002' },
    oropharyngealNeckExamination: { neckMass: 'critical:NECK-001', cervicalLymphadenopathy: 'medium:LN-001',
      thyroidEnlarged: 'medium:THY-001' },
    externalExamination: { facialAsymmetry: 'medium:EXT-001', skinLesions: 'low:EXT-002' },
  })) {
    for (const [key, flag] of Object.entries(fields)) check({ [section]: { [key]: 'yes' } }, flag);
  }
  check({ oropharyngealNeckExamination: { tonsils: 'asymmetric' } }, 'high:OROPHX-001');
  check({ oropharyngealNeckExamination: { oralMucosa: 'ulcerated' } }, 'high:OROPHX-002');
  for (const [symptom, flag] of [['hearingLoss', 'critical:AUD-001'], ['vertigo', 'high:VEST-001']]) {
    const pastEntHistory = { [symptom]: 'yes' };
    check({ pastEntHistory });
    check({ pastEntHistory, historyOfPresentIllness: { onsetType: 'sudden' } }, flag);
  }
  for (const ear of ['left', 'right']) {
    const suffix = '-' + ear.toUpperCase();
    check({ otoscopy: { [ear]: { tympanicMembrane: 'perforated' } } }, 'high:OTO-PERF' + suffix);
    check({ otoscopy: { [ear]: { tympanicMembrane: 'effusion' } } }, 'medium:OTO-EFFU' + suffix);
    check({ anteriorRhinoscopy: { [ear]: { polyps: 'medium', discharge: 'purulent' } } },
      'medium:RHINO-POLYPM' + suffix, 'medium:RHINO-PUS' + suffix);
    check({ anteriorRhinoscopy: { [ear]: { polyps: 'large', discharge: 'blood' } } },
      'high:RHINO-POLYP' + suffix, 'high:RHINO-BLOOD' + suffix);
  }
  for (const [keys, flag] of [
    [['frustratedRestlessIrritable', 'sad', 'embarrassed', 'fatigue'], 'medium:SNOT-PSY'],
    [['difficultyFallingAsleep', 'wakingUpAtNight', 'lackOfGoodNightsSleep', 'wakingUpTired'], 'medium:SNOT-SLEEP'],
  ]) {
    const snot22 = Object.fromEntries(keys.map((key) => [key, 3]));
    check({ snot22 }, flag);
    snot22[keys[0]] = 2;
    check({ snot22 });
  }
  for (const key of Object.keys(state.snot22)) {
    const data = structuredClone(state);
    data.snot22[key] = null;
    const grade = engine.calculateSnot22(data);
    assert.deepEqual([grade.answeredCount, grade.totalScore, grade.severityLevel], [21, null, ''], key);
    check({ snot22: data.snot22 }, 'medium:INCOMPLETE-001');
  }
  for (const [score, level] of [[7, 'normal'], [8, 'mild'], [20, 'mild'], [21, 'moderate'], [50, 'moderate'], [51, 'severe']]) {
    assert.equal(engine.classifySnot22Score(score), level);
  }
  if (side === 'html') {
    const labels = { normal: 'Normal', mild: 'Mild', moderate: 'Moderate', severe: 'Severe' };
    for (const [level, label] of Object.entries(labels)) {
      assert.ok(engine.severityLabel(level).startsWith(label));
      assert.equal(engine.severityClass(level), 'severity-' + (level === 'normal' ? 'mild' : level));
    }
    assert.equal(engine.severityClass(''), '');
    assert.equal(engine.severityLabel(''), '');
    const grade = (name) => engine.calculateSnot22(personas.find((p) => p.name === name).state);
    assert.equal(engine.scoreText(grade('normal-range')), '5 / 110');
    const withheld = grade('partly-answered-withheld');
    assert.equal(engine.scoreText(withheld), 'Incomplete');
    assert.match(engine.severityText(withheld), /withheld/);
    const provisional = grade('partly-answered-provisional');
    assert.match(engine.scoreText(provisional), /^At least /);
    assert.match(engine.severityText(provisional), /provisional/);
  }
};

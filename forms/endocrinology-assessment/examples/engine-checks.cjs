'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'all-axes-normal');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // Vary one axis. With the other five normal its grade must also be the overall grade.
  function axis(name, section, cases) {
    for (const [fields, status, ...flags] of cases) {
      const data = structuredClone(state);
      Object.assign(data[section], fields);
      const grade = engine.calculateGrades(data);
      const result = grade.axisGrades.find((row) => row.axis === name);
      assert.deepEqual([result.status, grade.overallStatus], [status, status], JSON.stringify(fields));
      check({ [section]: fields }, ...flags);
    }
  }
  axis('Thyroid', 'thyroidAxis', [
    [{ tsh: 0.09, ft4: 26 }, 'severe', 'critical:THY-001'],
    [{ tsh: 0.1, ft4: 25 }, 'subclinical'], [{ tsh: 0.4 }, 'normal'], [{ tsh: 4 }, 'normal'],
    [{ tsh: 10 }, 'subclinical'], [{ tsh: 10.1, ft4: null }, 'subclinical', 'high:THY-002'],
    [{ tsh: 10.1, ft4: 8 }, 'severe', 'high:THY-002'], [{ ft3: 3.4 }, 'moderate'],
    [{ ft3: 6.6 }, 'moderate'], [{ goitre: 'yes' }, 'mild'],
    [{ antibodiesPositive: 'yes' }, 'subclinical', 'medium:THY-003'],
  ]);
  const symptomatic = structuredClone(state);
  symptomatic.thyroidAxis.tsh = 5;
  symptomatic.presentingSymptoms.tremor = 'yes';
  assert.equal(engine.calculateGrades(symptomatic).overallStatus, 'mild');
  axis('Adrenal', 'adrenalAxis', [
    [{ morningCortisol: 149 }, 'severe', 'critical:ADR-001'],
    [{ morningCortisol: 150 }, 'subclinical', 'medium:ADR-004'],
    [{ morningCortisol: 300 }, 'subclinical', 'medium:ADR-004'],
    [{ morningCortisol: 301 }, 'normal'], [{ morningCortisol: 701 }, 'mild'],
    [{ acth: 23 }, 'moderate'], [{ acth: 1 }, 'mild'],
    [{ posturalHypotension: 'yes' }, 'mild'],
    [{ posturalHypotension: 'yes', hyperpigmentation: 'yes' }, 'moderate', 'high:ADR-002'],
    [{ cushingoidFeatures: 'yes' }, 'moderate', 'high:ADR-003'],
  ]);
  axis('Glucose', 'glucoseMetabolism', [
    [{ hba1c: 42 }, 'subclinical'], [{ hba1c: 48 }, 'mild'], [{ hba1c: 58 }, 'moderate'],
    [{ hba1c: 74 }, 'moderate'], [{ hba1c: 75 }, 'severe', 'high:GLU-001'],
    [{ fastingGlucose: 5.6 }, 'subclinical'], [{ fastingGlucose: 7 }, 'moderate'],
    [{ fastingGlucose: 11.1 }, 'severe'], [{ randomGlucose: 19.9 }, 'moderate'],
    [{ randomGlucose: 20 }, 'moderate', 'critical:GLU-002'],
    [{ hypoglycaemiaEpisodes: 'yes' }, 'mild', 'high:GLU-003'], [{ knownDiabetes: 'yes' }, 'mild'],
  ]);
  axis('Reproductive', 'reproductiveAxis', [
    [{ menstrualIrregularity: 'yes' }, 'mild'], [{ libidoChange: 'yes' }, 'mild'],
    [{ infertility: 'yes' }, 'moderate', 'medium:REP-002'],
    [{ galactorrhoea: 'yes' }, 'moderate', 'high:REP-001'],
    [{ fsh: 26 }, 'moderate'], [{ lh: 26 }, 'mild'], [{ testosterone: 2.6 }, 'mild'],
  ]);
  const male = structuredClone(state);
  male.demographics.sex = 'male';
  male.reproductiveAxis.testosterone = 7;
  assert.equal(engine.calculateGrades(male).overallStatus, 'moderate');
  axis('Pituitary', 'pituitaryFunction', [
    [{ prolactin: 501 }, 'mild'], [{ prolactin: 5000 }, 'moderate'],
    [{ prolactin: 5001 }, 'severe', 'critical:PIT-002'], [{ igf1: 51 }, 'moderate'],
    [{ growthHormone: 6 }, 'mild'], [{ headaches: 'yes' }, 'mild'],
    [{ visualDisturbance: 'yes' }, 'severe', 'critical:PIT-001'],
    [{ acromegalicFeatures: 'yes' }, 'moderate', 'high:PIT-003'],
  ]);
  axis('Bone & Calcium', 'boneCalcium', [
    [{ calciumCorrected: 1.89 }, 'severe', 'critical:BON-003'], [{ calciumCorrected: 1.9 }, 'moderate'],
    [{ calciumCorrected: 2.6 }, 'normal'], [{ calciumCorrected: 3 }, 'moderate', 'high:BON-002'],
    [{ calciumCorrected: 3.01 }, 'severe', 'critical:BON-001'],
    [{ pth: 7 }, 'mild'], [{ pth: 1.5 }, 'mild'], [{ bonePain: 'yes' }, 'mild'],
    [{ vitaminD: 24 }, 'moderate', 'medium:BON-005'], [{ vitaminD: 25 }, 'mild'],
    [{ fragilityFracture: 'yes' }, 'moderate', 'high:BON-004'],
  ]);
  check({ medicationsLifestyle: { steroidUse: 'yes' } }, 'high:MED-001');
  check({ medicationsLifestyle: { smoking: 'current' } }, 'medium:LIF-001');
  check({ medicationsLifestyle: { familyHistoryEndocrine: '  ' } });
  check({ medicationsLifestyle: { familyHistoryEndocrine: 'Diabetes' } }, 'low:FAM-001');
  check({ demographics: { bmi: 34.9 } });
  check({ demographics: { bmi: 35 } }, 'medium:DEM-001');

  // Incomplete key items and invalid negative lab values withhold overall normal.
  for (const [sec, fields] of [
    ['thyroidAxis', { tsh: -1 }],
    ['adrenalAxis', { morningCortisol: -1 }],
    ['glucoseMetabolism', { knownDiabetes: '' }],
    ['glucoseMetabolism', { hba1c: null, fastingGlucose: null }],
    ['boneCalcium', { calciumCorrected: -1 }],
    ['pituitaryFunction', { prolactin: -1 }]
  ]) {
    const d = structuredClone(state);
    Object.assign(d[sec], fields);
    const g = engine.calculateGrades(d);
    assert.equal(g.overallStatus, '', `${sec}:${JSON.stringify(fields)}`);
    assert.ok(engine.detectAdditionalFlags(d).some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
  const noSexTesto = structuredClone(state);
  noSexTesto.demographics.sex = '';
  noSexTesto.reproductiveAxis.testosterone = 5;
  assert.equal(engine.calculateGrades(noSexTesto).overallStatus, '');
};

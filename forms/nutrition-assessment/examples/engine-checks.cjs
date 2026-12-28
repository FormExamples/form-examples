'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'low-well-nourished');
  const grade = side === 'html' ? engine.calculateMUST : engine.calculateNutritionGrade;
  const check = flagCases(engine.detectAdditionalFlags, state);
  for (const [bmi, ...flags] of [[15.9, 'high:BMI-001'], [16, 'high:BMI-002'], [18.5], [39.9], [40, 'medium:BMI-003']]) {
    check({ anthropometricMeasurements: { bmi } }, ...flags);
  }
  for (const [weightLossPercent, ...flags] of [[4.9], [5, 'medium:WL-003'], [10, 'medium:WL-003'],
    [10.1, 'high:WL-002'], [15, 'high:WL-002'], [15.1, 'high:WL-001']]) {
    check({ anthropometricMeasurements: { weightLossPercent } }, ...flags);
  }
  for (const [section, fields] of Object.entries({
    dietaryHistory: { appetiteDecreased: 'medium:INTAKE-001' },
    swallowingOralHealth: { chokingEpisodes: 'high:SWAL-001', swallowingDifficulty: 'high:SWAL-002',
      coughingWhileEating: 'high:SWAL-003', mouthSores: 'medium:ORAL-002' },
    gastrointestinalFunction: { vomiting: 'high:GI-001', diarrhea: 'high:GI-002', nausea: 'medium:GI-003',
      constipation: 'low:GI-004', earlysatiety: 'medium:GI-005' },
    currentNutritionalSupport: { parenteralNutrition: 'high:SUPP-001', enteralFeeding: 'medium:SUPP-002' },
  })) {
    for (const [key, flag] of Object.entries(fields)) check({ [section]: { [key]: 'yes' } }, flag);
  }
  check({ currentNutritionalSupport: { dieticianInvolvement: 'no' } }, 'low:SUPP-003');
  check({ dietaryHistory: { fluidIntakeAdequate: 'no' } }, 'medium:HYDR-001');
  check({ dietaryHistory: { foodIntakeReduced: 'yes', reducedIntakeDays: 5 } }, 'medium:INTAKE-003');
  check({ dietaryHistory: { foodIntakeReduced: 'yes', reducedIntakeDays: 6 } }, 'high:INTAKE-002');
  check({ dietaryHistory: { alcoholUse: 'yes', alcoholUnitsPerWeek: 14 } });
  check({ dietaryHistory: { alcoholUse: 'yes', alcoholUnitsPerWeek: 15 } }, 'medium:ALC-001');
  check({ swallowingOralHealth: { dentureUse: 'yes', denturesFitWell: 'no' } }, 'medium:ORAL-001');
  check({ foodAllergiesIntolerances: { foodAllergies: [{ severity: 'anaphylaxis' }] } },
    'high:ALLERGY-ANAPH-0', 'medium:ALLERGY-001');

  for (const key of ['bmiCategory', 'weightLossCategory', 'acuteDisease']) {
    const data = structuredClone(state);
    data.nutritionalScreening[key] = '';
    const result = grade(data);
    assert.deepEqual([result.mustScore, result.mustRisk, result.severity], [null, '', ''], key);
    check({ nutritionalScreening: data.nutritionalScreening }, 'medium:INCOMPLETE-001');
  }
  for (const [section, change] of [
    ['anthropometricMeasurements', { weightLossPercent: 16 }],
    ['nutritionalScreening', { acuteDisease: 'acutely-ill-no-intake-5d' }],
    ['swallowingOralHealth', { swallowingDifficulty: 'yes', chokingEpisodes: 'yes' }],
    ['currentNutritionalSupport', { parenteralNutrition: 'yes' }],
  ]) {
    const data = structuredClone(state);
    data.nutritionalScreening.weightLossCategory = '>10';
    assert.equal(grade(data).severity, 'high');
    Object.assign(data[section], change);
    assert.equal(grade(data).severity, 'critical', section);
  }
  if (side === 'html') {
    for (const [level, label] of [['low', 'Well-Nourished'], ['moderate', 'At Risk of Malnutrition'],
      ['high', 'Malnourished'], ['critical', 'Severe Malnutrition with Complications'], ['', 'Incomplete']]) {
      assert.equal(engine.severityLabel(level), label);
      assert.equal(engine.severityClass(level), level ? 'severity-' + level : '');
    }
    for (const [risk, label] of [['low', 'Low Risk'], ['medium', 'Medium Risk'], ['high', 'High Risk'], ['', 'Incomplete']]) {
      assert.equal(engine.mustRiskLabel(risk), label);
    }
    assert.equal(engine.mustRiskLabel('medium', true), 'At least Medium Risk');
    assert.equal(engine.mustScoreText(null, 1), 'At least 1 / 6');
    assert.equal(engine.mustScoreText(null, 0), 'Incomplete');
    assert.equal(engine.mustScoreText(0, 0), '0 / 6');
  }
};

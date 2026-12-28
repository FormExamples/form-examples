'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'low-risk');
  const baseline = structuredClone(state);
  baseline.obstetricHistory.previousComplications.cesareanSection = 'no';
  baseline.vitalSigns.fetalHeartRate = null;
  baseline.laboratoryResults.glucose = null;
  baseline.laboratoryResults.gbs = '';

  function check(data, score, level, provisional, rules, high = [], medium = []) {
    const grade = engine.calculateRisk(data);
    const flags = engine.detectAdditionalFlags(data);
    assert.deepEqual([grade.riskScore, grade.riskLevel, grade.provisional], [score, level, provisional]);
    assert.deepEqual(grade.firedRules.map((r) => r.id).sort(), rules.map((id) => 'RISK-' + id).sort());
    assert.deepEqual(flags.map((f) => [f.id, f.priority]), [
      ...high.map((id) => ['FLAG-' + id, 'high']),
      ...medium.map((id) => ['FLAG-' + id, 'medium']),
    ]);
    return flags;
  }

  for (const [weeks, site, movement, missing] of [
    [20, '', '', ''],
    [21, '', '', 'placental site'],
    [21, 'fundal', '', ''],
    [23, 'fundal', '', ''],
    [24, 'fundal', '', 'reduced fetal movement'],
    [24, 'fundal', 'no', ''],
  ]) {
    const data = structuredClone(baseline);
    Object.assign(data.pregnancyDetails, { gestationalWeeks: weeks, placentaLocation: site });
    data.currentSymptoms.reducedFetalMovement = movement;
    if (missing) {
      const [flag] = check(data, null, '', false, [], [], ['INCOMPLETE-001']);
      assert.ok(flag.message.includes(missing));
    } else check(data, 0, 'low', false, []);
  }

  // Exercise each rule alone so two incorrect weights cannot cancel each other.
  for (const [section, key, value, points, id, high, medium] of [
    ['previousComplications', 'preeclampsia', 'yes', 3, 'OB-001'],
    ['previousComplications', 'gestationalDiabetes', 'yes', 2, 'OB-002', [], ['GDM-002']],
    ['previousComplications', 'pretermBirth', 'yes', 3, 'OB-003', [], ['PRETERM-001']],
    ['previousComplications', 'cesareanSection', 'yes', 1, 'OB-004'],
    ['medicalHistory', 'hypertension', 'yes', 3, 'MED-001'],
    ['medicalHistory', 'diabetes', 'yes', 3, 'MED-002'],
    ['medicalHistory', 'autoimmune', 'yes', 2, 'MED-003'],
    ['medicalHistory', 'thyroid', 'yes', 2, 'MED-004'],
    ['pregnancyDetails', 'multipleGestation', 'yes', 3, 'PREG-001', [], ['MULTI-001']],
    ['pregnancyDetails', 'placentaLocation', 'previa', 4, 'PREG-002', ['PLACENTA-001']],
    ['pregnancyDetails', 'placentaLocation', 'low-lying', 4, 'PREG-002'],
    ['pregnancyDetails', 'conceptionMethod', 'ivf', 1, 'PREG-003'],
    ['pregnancyDetails', 'conceptionMethod', 'icsi', 1, 'PREG-003'],
    ['vitalSigns', 'bloodPressureSystolic', 140, 3, 'VITAL-001', ['BP-001']],
    ['vitalSigns', 'bloodPressureDiastolic', 110, 3, 'VITAL-001', ['BP-001', 'BP-002']],
    ['vitalSigns', 'bmi', 30, 2, 'VITAL-002'],
    ['vitalSigns', 'fetalHeartRate', 109, 3, 'VITAL-003', ['FHR-001']],
    ['vitalSigns', 'fetalHeartRate', 161, 3, 'VITAL-003', ['FHR-001']],
    ['laboratoryResults', 'rhFactor', 'negative', 2, 'LAB-001', [], ['RH-001']],
    ['laboratoryResults', 'hemoglobin', 10.9, 1, 'LAB-002', [], ['ANEMIA-001']],
    ['laboratoryResults', 'glucose', 7.9, 2, 'LAB-003', [], ['GDM-001']],
    ['laboratoryResults', 'gbs', 'yes', 1, 'LAB-004'],
    ['lifestyleNutrition', 'smoking', 'yes', 2, 'LIFE-001', [], ['SMOKE-001']],
    ['lifestyleNutrition', 'alcohol', 'yes', 3, 'LIFE-002', ['ALCOHOL-001']],
    ['lifestyleNutrition', 'drugs', 'yes', 3, 'LIFE-003', ['DRUGS-001']],
    ['lifestyleNutrition', 'folicAcid', 'no', 1, 'LIFE-004'],
    ['mentalHealthScreening', 'edinburghScore', 10, 0, null, [], ['EPDS-002']],
    ['mentalHealthScreening', 'edinburghScore', 13, 2, 'MH-001', ['EPDS-001']],
    ['mentalHealthScreening', 'anxietyLevel', 'severe', 2, 'MH-002'],
    ['mentalHealthScreening', 'domesticViolenceScreen', 'yes', 4, 'MH-003', ['DV-001']],
    ['currentSymptoms', 'bleeding', 'yes', 4, 'SX-001', ['BLEED-001']],
    ['currentSymptoms', 'reducedFetalMovement', 'yes', 3, 'SX-002', ['FETAL-001']],
    ['currentSymptoms', 'visionChanges', 'yes', 2, 'SX-003'],
    ['currentSymptoms', 'headache', 'yes', 2, 'SX-004'],
  ]) {
    const data = structuredClone(baseline);
    data.pregnancyDetails.gestationalWeeks = 24;
    const group = section === 'previousComplications' ? data.obstetricHistory[section] : data[section];
    group[key] = value;
    check(data, points, points < 3 ? 'low' : 'moderate', false, id ? [id] : [], high, medium);
  }

  const partial = structuredClone(baseline);
  partial.vitalSigns.bmi = null;
  partial.medicalHistory.hypertension = 'yes';
  check(partial, 3, 'moderate', true, ['MED-001'], [], ['INCOMPLETE-001']);
  partial.obstetricHistory.previousComplications.preeclampsia = 'yes';
  check(partial, 6, 'high', true, ['OB-001', 'MED-001'], ['PE-002'], ['INCOMPLETE-001']);
  Object.assign(partial.currentSymptoms, { headache: 'yes', visionChanges: 'yes', edema: 'yes' });
  check(partial, 10, 'very-high', false, ['OB-001', 'MED-001', 'SX-003', 'SX-004'],
    ['PE-001', 'PE-002'], ['INCOMPLETE-001']);
};

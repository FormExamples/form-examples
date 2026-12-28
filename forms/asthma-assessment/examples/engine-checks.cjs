'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'well-controlled');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // Vary one item at a time. The other four answers contribute 20.
  const responses = {
    activityLimitation: ['extremely', 'a-lot', 'somewhat', 'a-little', 'not-at-all'],
    daytimeSymptoms: ['more-than-once-a-day', 'once-a-day', 'three-to-six', 'once-or-twice', 'not-at-all'],
    nighttimeAwakening: ['four-or-more-nights', 'two-to-three-nights', 'once-a-week', 'once-or-twice', 'not-at-all'],
    rescueInhalerUse: ['two-or-more-times-a-day', 'once-a-day', 'three-to-six', 'once-or-twice', 'not-at-all'],
    selfRatedControl: ['not-controlled-at-all', 'poorly-controlled', 'somewhat-controlled', 'well-controlled', 'completely-controlled'],
  };
  for (const [key, answers] of Object.entries(responses)) {
    const data = structuredClone(state);
    for (const [index, value] of answers.entries()) {
      data.symptomFrequency[key] = value;
      assert.equal(engine.calculateACT(data).actScore, 21 + index, key + ' ' + value);
    }
    data.symptomFrequency[key] = '';
    const grade = engine.calculateACT(data);
    assert.deepEqual([grade.answeredCount, grade.actScore, grade.controlLevel], [4, null, ''], key);
    check({ symptomFrequency: { [key]: '' } }, 'medium:ACT-001');
  }
  for (const [field, limit, flag] of [
    ['hospitalisationsLastYear', 2, 'high:EXAC-003'], ['edVisitsLastYear', 3, 'high:EXAC-004'],
    ['oralSteroidCoursesLastYear', 2, 'high:EXAC-005'], ['exacerbationsLastYear', 3, 'high:FREQ-001'],
  ]) {
    check({ exacerbationHistory: { [field]: limit - 1 } });
    check({ exacerbationHistory: { [field]: limit } }, flag);
  }
  check({ exacerbationHistory: { icuAdmissions: 'yes' } }, 'high:EXAC-001');
  check({ exacerbationHistory: { intubationHistory: 'yes' } }, 'high:EXAC-002');
  check({ currentMedications: { oralSteroids: 'yes' } }, 'high:MEDS-001');
  check({ currentMedications: { medicationAdherence: 'poor' } }, 'medium:MEDS-002');
  check({ currentMedications: { inhalerTechniqueReviewed: 'no' } }, 'medium:MEDS-003');
  check({ lungFunction: { fev1Percent: 59 } }, 'high:LUNG-001');
  check({ lungFunction: { fev1Percent: 60 } }, 'medium:LUNG-002');
  check({ lungFunction: { fev1Percent: 80, peakFlowPercent: 60 } });
  check({ lungFunction: { peakFlowPercent: 59 } }, 'high:LUNG-003');
  check({ allergies: { drugAllergies: [{ severity: 'mild' }, { severity: 'anaphylaxis' }] } },
    'medium:ALLERGY-001', 'high:ALLERGY-ANAPH-1');
  check({ socialHistory: { smoking: 'current' } }, 'high:SMOKE-001');
  check({ socialHistory: { vaping: 'current' } }, 'medium:VAPE-001');
  check({ socialHistory: { occupationalExposures: 'yes' } }, 'medium:ENV-001');
  check({ socialHistory: { moldExposure: 'yes' } }, 'medium:ENV-002');
  check({ triggers: { occupational: 'yes' } }, 'high:OCCUP-001');
  for (const [key, flag] of Object.entries({
    gord: 'medium:COMOR-001', obesity: 'medium:COMOR-002', anxiety: 'medium:COMOR-003',
    depression: 'medium:COMOR-003', allergicRhinitis: 'low:COMOR-004', vocalCordDysfunction: 'medium:COMOR-005',
  })) check({ comorbidities: { [key]: 'yes' } }, flag);

  if (side === 'html') {
    for (const [score, level, label, css] of [
      [15, 'very-poorly-controlled', 'Very Poorly Controlled', 'control-very-poor'],
      [16, 'not-well-controlled', 'Not Well Controlled', 'control-not-well'],
      [20, 'well-controlled-but-could-be-better', 'Well Controlled, Could Be Better', 'control-well-could-be-better'],
      [25, 'well-controlled', 'Well Controlled', 'control-well'],
    ]) {
      assert.equal(engine.classifyACTScore(score), level);
      assert.equal(engine.controlLevelLabel(level), label);
      assert.equal(engine.controlLevelClass(level), css);
      assert.equal(engine.controlLevelLabel(level, true), 'At best: ' + label);
    }
    assert.equal(engine.controlLevelLabel(''), 'Incomplete');
    assert.equal(engine.controlLevelClass(''), '');
  }
};

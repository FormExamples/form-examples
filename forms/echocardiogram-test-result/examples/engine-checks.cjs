'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-complete-study');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });
  const flag = (g, id) => g.flags.find((f) => f.flagId === 'F-' + id);

  // Required omissions withhold a normal result.
  for (const field of [
    'echoType',
    'studyQuality',
    'aorticStenosis',
    'aorticRegurgitation',
    'mitralStenosis',
    'mitralRegurgitation',
    'findingsNarrative',
    'impression',
    'normalStudy'
  ]) {
    const blanks =
      field === 'normalStudy'
        ? [null, undefined, false]
        : field === 'findingsNarrative' || field === 'impression'
          ? [null, undefined, '   ']
          : [null, undefined, '', 'unknown'];
    for (const blank of blanks) {
      const g = grade({ [field]: blank });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.abnormalitySeverity, '', field);
      assert.equal(g.reportingCategory, '', field);
      assert.equal(g.followUpUrgency, '', field);
      assert.equal(g.recommendation, '', field);
      assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
    }
  }

  // LV function requires either lvFunction or a valid LVEF.
  assert.equal(grade({ lvFunction: '', lvEjectionFractionPercent: null }).resultClassification, '');
  assert.equal(grade({ lvFunction: '', lvEjectionFractionPercent: 55 }).resultClassification, 'normal');
  assert.equal(grade({ lvFunction: 'normal', lvEjectionFractionPercent: null }).resultClassification, 'normal');

  // Invalid numeric measurements withhold a normal result.
  for (const change of [
    { lvEjectionFractionPercent: -1 },
    { lvEjectionFractionPercent: 101 },
    { lvEjectionFractionPercent: NaN },
    { lvInternalDiameterDiastoleMm: -1 },
    { lvInternalDiameterDiastoleMm: 201 },
    { pulmonaryArterySystolicPressureMmhg: -1 },
    { pulmonaryArterySystolicPressureMmhg: 201 }
  ]) {
    const g = grade(change);
    assert.equal(g.resultClassification, '', JSON.stringify(change));
    assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
  }

  // Optional context lowers completeness without withholding a normal result.
  const optional = grade({ clinicalHistory: null, pulmonaryArterySystolicPressureMmhg: null });
  assert.equal(optional.resultClassification, 'normal');
  assert.equal(optional.reportCompletenessPercent, 67);

  // Minor abnormalities (mild valve, mild LV impairment, LVH) grade minor + recommended + routine-follow-up.
  for (const change of [
    { mitralRegurgitation: 'mild' },
    { lvFunction: 'mildly-impaired' },
    { lvEjectionFractionPercent: 45, lvFunction: '' },
    { lvHypertrophy: true }
  ]) {
    const g = grade(change);
    assert.equal(g.resultClassification, 'abnormal', JSON.stringify(change));
    assert.equal(g.abnormalitySeverity, 'minor', JSON.stringify(change));
    assert.equal(g.followUpUrgency, 'recommended', JSON.stringify(change));
    assert.equal(g.recommendation, 'routine-follow-up', JSON.stringify(change));
  }

  // Raised abnormal findings take precedence over poor study quality.
  const poorWithMod = grade({ studyQuality: 'poor', lvFunction: 'moderately-impaired' });
  assert.equal(poorWithMod.resultClassification, 'abnormal');
  assert.equal(poorWithMod.abnormalitySeverity, 'moderate');
  assert.equal(flag(poorWithMod, 'LIMITED-QUALITY-001').priority, 'high');

  // Severe LVEF (< 30) triggers critical even without qualitative grade.
  const lowEf = grade({ lvEjectionFractionPercent: 25, lvFunction: '' });
  assert.equal(lowEf.resultClassification, 'critical');
  assert.equal(lowEf.reportingCategory, 'severe-lv-impairment');
  assert.equal(lowEf.followUpUrgency, 'critical-alert');

  // Direct axis checks for urgent and critical fallbacks in gradeFollowUp.
  const urgentFu = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgentFu.followUpUrgency, 'urgent');
  assert.equal(urgentFu.firedRules[0].ruleId, 'R-FU-URGENT-01');
  const criticalFu = engine.gradeFollowUp(state, 'critical', 'major');
  assert.equal(criticalFu.followUpUrgency, 'critical-alert');
  assert.equal(criticalFu.firedRules[0].ruleId, 'R-FU-CRITICAL-01');
};

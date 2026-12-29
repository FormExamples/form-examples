'use strict';

const assert = require('node:assert/strict');

module.exports = ({ calculateGrade }, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-diagnostic-bronchoscopy-complete');
  const grade = (changes) => calculateGrade({ ...state, ...changes });
  const flag = (g, id) => g.flags.find((f) => f.flagId === 'F-' + id);
  for (const field of ['procedure', 'extentExamined', 'findingsNarrative', 'impression',
    'complication', 'normalExamination']) {
    for (const blank of field === 'normalExamination' ? [null, undefined, false] : [null, undefined, '   ']) {
      const g = grade({ [field]: blank, reportingCategory: 'normal' });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.abnormalitySeverity, '', field);
      assert.equal(g.reportingCategory, '', field);
      assert.equal(g.recommendation, '', field);
      assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
    }
  }
  const optional = grade({ clinicalHistory: null, samplesTaken: undefined, sedationUsed: '' });
  assert.equal(optional.resultClassification, 'normal');
  assert.equal(optional.reportCompletenessPercent, 60);
  for (const complication of ['hypoxia', 'other']) {
    for (const impression of [null, state.impression]) {
      const g = grade({ complication, impression });
      assert.equal(g.resultClassification, 'inconclusive');
      assert.equal(g.abnormalitySeverity, '');
      assert.equal(g.reportingCategory, 'indeterminate');
      assert.equal(g.followUpUrgency, 'recommended');
      assert.equal(flag(g, 'INADEQUATE-TECHNIQUE-001').priority, complication === 'hypoxia' ? 'high' : 'medium');
    }
    const raised = grade({ complication, foreignBody: true, originatingRequestReference: null });
    assert.equal(raised.resultClassification, 'abnormal');
    assert.equal(raised.reportingCategory, 'foreign-body');
    assert.equal(raised.abnormalitySeverity, 'moderate');
    assert.ok(flag(raised, 'URGENT-REFERRAL-002') && flag(raised, 'UNEXPECTED-FINDING-001'));
  }
  for (const change of [{ bleeding: true }, { complication: 'bleeding' },
    { complication: 'pneumothorax' }, { endobronchialLesion: true }]) {
    const g = grade({ ...change, impression: null, extrinsicCompression: true, lesionLocation: null });
    assert.equal(g.resultClassification, 'critical');
    assert.equal(g.abnormalitySeverity, 'major');
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.equal(g.recommendation, 'urgent-review');
    assert.equal(flag(g, 'CRITICAL-RESULT-001').priority, 'high');
    assert.ok(flag(g, 'ABNORMAL-ACTION-001') && flag(g, 'MISSING-IMPRESSION-001'));
    assert.ok(flag(g, 'INCOMPLETE-REPORT-001') && flag(g, 'CRITICAL-RESULT-002'));
    assert.ok(!flag(grade({ ...change, criticalResultCommunicated: true }), 'CRITICAL-RESULT-002'));
    if (change.endobronchialLesion) assert.ok(flag(g, 'MISSING-MEASUREMENT-001'));
  }
  const secretions = grade({ secretionsPurulent: true, normalExamination: false });
  assert.equal(secretions.resultClassification, 'abnormal');
  assert.equal(secretions.abnormalitySeverity, 'minor');
  assert.equal(secretions.followUpUrgency, 'recommended');
  assert.equal(secretions.firedRules[0].ruleId, 'R-CLASS-ABNORMAL-02');
  assert.equal(flag(secretions, 'INCIDENTAL-FINDING-001').priority, 'low');
  const combined = grade({ secretionsPurulent: true, mucosalAbnormality: true });
  assert.equal(combined.abnormalitySeverity, 'moderate');
  assert.equal(combined.reportingCategory, 'mucosal-abnormality');
  assert.equal(combined.firedRules[0].ruleId, 'R-CLASS-ABNORMAL-01');
};

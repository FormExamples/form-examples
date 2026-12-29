'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'benign-complete-normal');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  for (const blank of [null, undefined, '   ']) {
    for (const field of ['specimenAdequacy', 'diagnosis', 'microscopicDescription', 'impression',
      'malignancyPresent', 'lymphovascularInvasion', 'resectionMargins']) {
      const g = grade({ [field]: blank, reportingCategory: 'benign' });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.reportingCategory, '', field);
      assert.equal(g.recommendation, '', field);
      assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
    }
  }
  const optional = grade({ resectionMargins: 'not-applicable', histologicalGrade: '',
    macroscopicDescription: null, clinicalHistory: '' });
  assert.equal(optional.resultClassification, 'normal');
  assert.equal(optional.reportCompletenessPercent, 60);

  for (const specimenAdequacy of ['inadequate', 'suboptimal']) {
    const limited = grade({ specimenAdequacy, diagnosis: null, reportingCategory: 'benign' });
    assert.equal(limited.resultClassification, 'inconclusive');
    assert.equal(limited.abnormalitySeverity, '');
    assert.equal(limited.reportingCategory, 'indeterminate');
    assert.equal(limited.recommendation, 'further-testing');
    assert.ok(limited.flags.some((f) => f.category === 'inadequate-technique'));
  }
  for (const changes of [{ resectionMargins: 'close' }, { lymphovascularInvasion: true },
    { malignancyPresent: true, histologicalGrade: 'well-differentiated' }]) {
    const g = grade({ ...changes, specimenAdequacy: 'inadequate' });
    assert.equal(g.resultClassification, 'abnormal');
    assert.doesNotMatch(g.reportingCategory, /benign/);
    assert.equal(g.recommendation, 'further-testing');
    assert.ok(g.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001'));
  }
  const major = grade({ malignancyPresent: true, histologicalGrade: 'undifferentiated',
    specimenAdequacy: 'inadequate', reportingCategory: ' G4 ' });
  assert.equal(major.reportingCategory, 'G4');
  assert.equal(major.followUpUrgency, 'urgent');
  assert.equal(major.recommendation, 'specialist-referral');

  for (const changes of [{ resectionMargins: 'involved' },
    { malignancyPresent: true, originatingRequestReference: null, resectionMargins: '' }]) {
    const g = grade({ ...changes, impression: null, specimenAdequacy: 'inadequate' });
    assert.equal(g.resultClassification, 'critical');
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.equal(g.recommendation, 'urgent-mdt');
    assert.ok(g.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-002' && f.priority === 'high'));
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-routine-cervical-screening-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });
  const flag = (g, id) => g.flags.find((f) => f.flagId === 'F-' + id);

  // Required omissions withhold a normal result (including reportingCategory).
  for (const field of ['specimenType', 'specimenAdequacy']) {
    for (const blank of [null, undefined, '', 'unknown']) {
      const g = grade({ [field]: blank, reportingCategory: 'negative' });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.abnormalitySeverity, '', field);
      assert.equal(g.reportingCategory, '', field);
      assert.equal(g.followUpUrgency, '', field);
      assert.equal(g.recommendation, '', field);
      assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
    }
  }
  for (const field of ['microscopicDescription', 'impression']) {
    for (const blank of [null, undefined, '   ']) {
      const g = grade({ [field]: blank, reportingCategory: 'negative' });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.reportingCategory, '', field);
      assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
    }
  }
  for (const field of ['malignancyPresent', 'dysplasiaPresent']) {
    for (const blank of [null, undefined]) {
      const g = grade({ [field]: blank });
      assert.equal(g.resultClassification, '', field);
      assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
    }
  }
  assert.equal(grade({ cytologyResultCategory: '', diagnosis: '' }).resultClassification, '');
  assert.equal(grade({ cytologyResultCategory: '', diagnosis: state.diagnosis }).resultClassification, 'normal');
  assert.equal(grade({ cytologyResultCategory: state.cytologyResultCategory, diagnosis: '' }).resultClassification, 'normal');

  // Cervical smear requires hpvResult === 'negative' for normal recall; non-cervical does not.
  for (const hpvResult of ['', 'not-tested', 'not-applicable', 'unknown']) {
    const g = grade({ specimenType: 'cervical-smear', hpvResult });
    assert.equal(g.resultClassification, '', hpvResult);
    assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
  }
  const nonCervical = grade({
    specimenType: 'fine-needle-aspiration-thyroid',
    cytologyResultCategory: 'Thy2 (benign)',
    hpvResult: 'not-applicable',
    clinicalHistory: null
  });
  assert.equal(nonCervical.resultClassification, 'normal');
  assert.equal(nonCervical.reportCompletenessPercent, 80);

  // Unsatisfactory specimen and non-diagnostic categories (Thy1, C1) yield inconclusive without raised findings.
  for (const change of [
    { specimenAdequacy: 'unsatisfactory' },
    { specimenType: 'fine-needle-aspiration-thyroid', cytologyResultCategory: 'Thy1 non-diagnostic', hpvResult: 'not-applicable' },
    { specimenType: 'fine-needle-aspiration-breast', cytologyResultCategory: 'C1 inadequate', hpvResult: 'not-applicable' }
  ]) {
    const g = grade(change);
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-imaging');
    assert.equal(g.firedRules[0].ruleId, 'R-CLASS-INCONCLUSIVE-01');
    assert.equal(flag(g, 'INADEQUATE-TECHNIQUE-001').priority, 'medium');
  }

  // Raised abnormal findings take precedence over unsatisfactory adequacy.
  const dysplasia = grade({
    specimenAdequacy: 'unsatisfactory',
    dysplasiaPresent: true,
    reportingCategory: '',
    originatingRequestReference: null
  });
  assert.equal(dysplasia.resultClassification, 'abnormal');
  assert.equal(dysplasia.abnormalitySeverity, 'moderate');
  assert.equal(dysplasia.reportingCategory, 'low-grade / borderline');
  assert.equal(dysplasia.followUpUrgency, 'recommended');
  assert.equal(dysplasia.recommendation, 'specialist-referral');
  assert.equal(flag(dysplasia, 'ABNORMAL-ACTION-001').priority, 'high');
  assert.ok(flag(dysplasia, 'INADEQUATE-TECHNIQUE-001'));
  assert.ok(flag(dysplasia, 'MISSING-MEASUREMENT-001'));
  assert.ok(flag(dysplasia, 'UNEXPECTED-FINDING-001'));

  for (const cat of ['low-grade dyskaryosis', 'borderline', 'Thy3a', 'Thy 4', 'C3', 'C4', 'suspicious']) {
    const g = grade({ cytologyResultCategory: cat, dysplasiaPresent: false });
    assert.equal(g.resultClassification, 'abnormal', cat);
    assert.equal(g.abnormalitySeverity, 'moderate', cat);
    assert.equal(flag(g, 'URGENT-REFERRAL-001').priority, 'medium');
  }

  // Isolated HPV positive takes precedence over unsatisfactory adequacy.
  const hpvUnsat = grade({ specimenAdequacy: 'unsatisfactory', hpvResult: 'positive' });
  assert.equal(hpvUnsat.resultClassification, 'abnormal');
  assert.equal(hpvUnsat.abnormalitySeverity, 'minor');
  assert.equal(hpvUnsat.firedRules[0].ruleId, 'R-CLASS-ABNORMAL-02');
  assert.ok(flag(hpvUnsat, 'INADEQUATE-TECHNIQUE-001'));

  // Previous high-grade comparison raises discrepancy flag.
  const prior = grade({ comparisonWithPrevious: 'Prior CIN2 on biopsy' });
  assert.equal(flag(prior, 'PREVIOUS-HIGH-GRADE-001').priority, 'medium');

  // High-grade category / malignancy auto-escalates even when incomplete.
  for (const cat of ['Thy5', 'C5', 'glandular neoplasia', 'high grade']) {
    const g = grade({ cytologyResultCategory: cat, impression: null, criticalResultCommunicated: true });
    assert.equal(g.resultClassification, 'critical', cat);
    assert.equal(g.followUpUrgency, 'critical-alert', cat);
    assert.ok(flag(g, 'CRITICAL-RESULT-001'));
    assert.ok(!flag(g, 'CRITICAL-RESULT-002'));
  }

  // Direct axis checks for gradeFollowUp urgent / critical fallback.
  const urgentFu = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgentFu.followUpUrgency, 'urgent');
  assert.equal(urgentFu.firedRules[0].ruleId, 'R-FU-URGENT-01');
  const criticalFu = engine.gradeFollowUp(state, 'critical', 'major');
  assert.equal(criticalFu.followUpUrgency, 'critical-alert');
  assert.equal(criticalFu.firedRules[0].ruleId, 'R-FU-CRITICAL-01');
};

const assert = require('node:assert/strict');

// Exercise the public axis directly. The composite grader only derives major
// severity from a critical finding, which must always take precedence.
module.exports = ({ calculateGrade, gradeFollowUp }, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-annual-health-check-complete');
  const grade = (changes) => calculateGrade({ ...state, ...changes });
  const flag = (g, id) => g.flags.some((f) => f.flagId === 'F-' + id);
  const emptyPanel = Object.fromEntries(Object.keys(state)
    .filter((k) => typeof state[k] === 'number' || k === 'inr').map((k) => [k, undefined]));
  for (const value of [undefined, null, '', '12', NaN, Infinity, -1]) {
    const g = grade({ ...emptyPanel, egfr: value, hba1cMmolMol: value, reportingCategory: 'normal' });
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, '');
    assert.equal(g.recommendation, '');
    assert.equal(g.reportCompletenessPercent, 80);
    assert.ok(flag(g, 'MISSING-RESULT-VALUE-001') && flag(g, 'INCOMPLETE-REPORT-001'));
    assert.ok(!flag(g, 'URGENT-REFERRAL-001'));
  }
  for (const key of Object.keys(emptyPanel)) {
    const g = grade({ ...emptyPanel, [key]: state[key] ?? 1 });
    assert.equal(g.resultClassification, 'normal', key);
    assert.equal(g.reportCompletenessPercent, 100, key);
  }
  assert.equal(grade({ ...emptyPanel, egfr: 0 }).reportingCategory, 'eGFR CKD G5 (<15)');
  assert.equal(grade({ ...emptyPanel, hba1cMmolMol: 34 }).reportingCategory, 'HbA1c normal (<42)');
  assert.equal(grade({ ...emptyPanel, hba1cMmolMol: 48 }).abnormalitySeverity, 'minor');
  for (const field of ['specimenType', 'specimenCondition', 'overallResultStatus', 'findingsNarrative', 'impression']) {
    for (const blank of [null, undefined, '  ']) {
      const g = grade({ [field]: blank, reportingCategory: 'normal' });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.reportingCategory, '', field);
      assert.equal(g.recommendation, '', field);
      assert.ok(flag(g, 'INCOMPLETE-REPORT-001'));
    }
  }
  const optional = grade({ clinicalHistory: null, comparisonWithPrevious: undefined, reportingCategory: null });
  assert.equal(optional.reportCompletenessPercent, 60);
  assert.equal(optional.resultClassification, 'normal');
  for (const specimenCondition of ['haemolysed', 'clotted', 'insufficient', 'lipaemic']) {
    const limited = grade({ specimenCondition });
    assert.equal(limited.resultClassification, 'inconclusive');
    assert.equal(limited.abnormalitySeverity, '');
    assert.equal(limited.reportingCategory, 'indeterminate');
    assert.equal(limited.recommendation, 'repeat-test');
    assert.ok(flag(limited, 'INADEQUATE-SPECIMEN-001'));
    const raised = grade({ specimenCondition, hba1cMmolMol: 48 });
    assert.equal(raised.resultClassification, 'abnormal');
    assert.equal(raised.abnormalitySeverity, 'minor');
    const abnormal = grade({ specimenCondition, abnormalResultsPresent: true, impression: null,
      originatingRequestReference: null });
    assert.equal(abnormal.resultClassification, specimenCondition === 'insufficient' ? 'inconclusive' : 'abnormal');
    assert.equal(abnormal.abnormalitySeverity, 'moderate');
    assert.ok(flag(abnormal, 'UNEXPECTED-FINDING-001'));
    for (const trigger of [{ criticalValuePresent: true }, { overallResultStatus: 'critical' }]) {
      const critical = grade({ ...trigger, specimenCondition, impression: null, criticalValueDetail: null });
      assert.equal(critical.resultClassification, 'critical');
      assert.equal(critical.followUpUrgency, 'critical-alert');
      assert.ok(flag(critical, 'CRITICAL-RESULT-003') && flag(critical, 'INCOMPLETE-REPORT-001'));
    }
  }

  const urgent = gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgent.followUpUrgency, 'urgent');
  assert.equal(urgent.firedRules[0].ruleId, 'R-FU-URGENT-01');
  assert.equal(gradeFollowUp(state, 'critical', 'major').followUpUrgency, 'critical-alert');
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'final-no-abnormality');
  const base = Object.assign({}, ...Object.values(state));
  const grade = (change) => engine.calculateGrade({ ...base, ...change });
  const flagged = (result, id) => result.flags.some((flag) => flag.flagId === id);

  for (const blank of ['', null, undefined, '  ']) {
    for (const field of ['clinicalSummary', 'examinationFindings', 'managementPlan', 'recommendedFollowUp']) {
      const result = grade({ [field]: blank });
      assert.equal(result.completenessPercent, 80);
      assert.equal(result.responseClassification, ['managementPlan', 'recommendedFollowUp'].includes(field) ? 'no-abnormality' : '');
      assert.equal(result.recommendation, '');
      assert.equal(result.targetTimeframe, '');
      assert.equal(result.recommendedAction, '');
      assert.ok(flagged(result, 'F-INCOMPLETE-RESPONSE-001'));
    }
    const missing = grade({ primaryDiagnosisCategory: blank, diagnosisNarrative: blank });
    assert.equal(missing.responseClassification, '');
    assert.ok(flagged(missing, 'F-MISSING-DIAGNOSIS-001'));
    assert.equal(grade({ lvEjectionFractionPercent: blank }).responseClassification, 'no-abnormality');
  }
  for (const primaryDiagnosisCategory of ['', 'other']) {
    const result = grade({ primaryDiagnosisCategory, nonCardiacCause: true });
    assert.equal(result.responseClassification, 'inconclusive');
    assert.equal(result.severity, '');
    assert.equal(result.recommendation, 'further-investigation');
  }
  assert.equal(grade({ primaryDiagnosisCategory: 'unknown' }).responseClassification, '');
  for (const primaryDiagnosisCategory of ['coronary-artery-disease', 'heart-failure', 'arrhythmia', 'valve-disease', 'hypertension', 'cardiomyopathy']) {
    const result = grade({ primaryDiagnosisCategory });
    assert.equal(result.responseClassification, 'cardiac-condition');
    assert.equal(result.severity, '');
    assert.equal(result.followUpUrgency, '');
    assert.ok(flagged(result, 'F-INCOMPLETE-RESPONSE-001'));
  }

  for (const lvEjectionFractionPercent of [-1, 101, NaN, Infinity, '35']) {
    const result = grade({ lvEjectionFractionPercent });
    assert.equal(result.responseClassification, '');
    assert.ok(!flagged(result, 'F-REDUCED-EJECTION-FRACTION-001'));
    assert.equal(grade({ lvEjectionFractionPercent, criticalResult: true }).followUpUrgency, 'critical-alert');
  }
  for (const [ef, severity] of [[0, 'major'], [39.9, 'major'], [40, 'minor'], [49.9, 'minor'], [50, 'none'], [100, 'none']]) {
    assert.equal(grade({ lvEjectionFractionPercent: ef }).severity, severity);
  }
  for (const finding of ['significantArrhythmia', 'significantValveDisease', 'reducedEjectionFraction']) {
    const result = grade({ [finding]: true, managementPlan: '', clinicalSummary: null });
    assert.equal(result.severity, 'major');
    assert.equal(result.followUpUrgency, 'urgent');
    assert.ok(flagged(result, 'F-INCOMPLETE-RESPONSE-001'));
  }
  assert.equal(grade({ ischaemiaOrCad: true }).severityCategory, 'ischaemia-cad');
  const raised = grade({ uncontrolledHypertension: true, lvEjectionFractionPercent: 42 });
  assert.equal(raised.severityCategory, 'uncontrolled-hypertension');
  assert.ok(flagged(raised, 'F-OTHER-001'));
  const critical = grade({ criticalResult: true, criticalResultCommunicated: true, uncontrolledHypertension: true });
  assert.ok(flagged(critical, 'F-CRITICAL-FINDING-001'));
  assert.ok(!flagged(critical, 'F-CRITICAL-FINDING-002'));
  assert.ok(!flagged(critical, 'F-OTHER-001'));
};

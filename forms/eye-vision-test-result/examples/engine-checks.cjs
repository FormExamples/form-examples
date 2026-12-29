'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: normal } = personas.find(
    (p) => p.name === 'normal-fundus-examination-complete'
  );

  function run(mut) {
    const s = structuredClone(normal);
    mut(s);
    return engine.calculateGrade(s);
  }

  // Referable retinopathy (pre-proliferative -> R2, major, urgent, F-ABNORMAL-ACTION-001)
  {
    const g = run((s) => {
      s.normalExamination = false;
      s.retinopathyGrade = 'pre-proliferative';
    });
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'major');
    assert.equal(g.reportingCategory, 'R2');
    assert.equal(g.followUpUrgency, 'urgent');
    assert.equal(g.recommendation, 'specialist-referral');
    assert.ok(g.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-001'));
  }

  // Proliferative retinopathy -> R3, critical, critical-alert
  {
    const g = run((s) => {
      s.normalExamination = false;
      s.retinopathyGrade = 'proliferative';
      s.criticalResultCommunicated = true;
    });
    assert.equal(g.resultClassification, 'critical');
    assert.equal(g.reportingCategory, 'R3');
    assert.equal(g.followUpUrgency, 'critical-alert');
  }

  // Maculopathy -> M1, major, urgent
  {
    const g = run((s) => {
      s.normalExamination = false;
      s.retinopathyGrade = 'maculopathy';
    });
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'major');
    assert.equal(g.reportingCategory, 'M1');
  }

  // Elevated IOP (24 mmHg) + macularAbnormality without originatingRequestReference -> moderate, F-URGENT-REFERRAL-001, F-UNEXPECTED-FINDING-001
  {
    const g = run((s) => {
      s.normalExamination = false;
      s.retinopathyGrade = 'none';
      s.intraocularPressureRightMmhg = 24;
      s.macularAbnormality = true;
      s.originatingRequestReference = '';
    });
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'R0M1');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'specialist-referral');
    assert.ok(g.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));
  }

  // Raised IOP checkbox without numeric IOP -> minor + F-MISSING-MEASUREMENT-001
  {
    const g = run((s) => {
      s.normalExamination = false;
      s.raisedIntraocularPressure = true;
      s.intraocularPressureRightMmhg = null;
      s.intraocularPressureLeftMmhg = null;
    });
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  }

  // Unilateral visual field defect without checkbox -> abnormal, minor
  {
    const g = run((s) => {
      s.visualFieldResult = 'defect-left';
    });
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
  }

  // Background retinopathy without checkbox -> abnormal, minor, R1
  {
    const g = run((s) => {
      s.retinopathyGrade = 'background';
    });
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'R1');
  }

  // Incomplete omissions: testType, normalExamination, retinopathyGrade, negative IOP
  for (const [label, mut] of [
    ['testType', (s) => { s.testType = ''; }],
    ['normalExamination', (s) => { s.normalExamination = false; }],
    ['retinopathyGrade', (s) => { s.retinopathyGrade = ''; }],
    ['negative IOP', (s) => { s.intraocularPressureRightMmhg = -5; }]
  ]) {
    const g = run(mut);
    assert.equal(g.resultClassification, '', `withholds normal for ${label}`);
    assert.equal(g.abnormalitySeverity, '', `withholds severity for ${label}`);
    assert.equal(g.recommendation, '', `withholds recommendation for ${label}`);
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
  }
};

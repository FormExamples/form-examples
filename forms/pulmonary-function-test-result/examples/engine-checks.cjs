'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-complete-study');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Complete study not flagged as normalSpirometry with no abnormal findings -> inconclusive (R-CLASS-INCONCLUSIVE-03).
  const notNormal = grade({ normalSpirometry: false });
  assert.equal(notNormal.resultClassification, 'inconclusive');
  assert.equal(notNormal.abnormalitySeverity, 'none');
  assert.equal(notNormal.reportingCategory, 'indeterminate');
  assert.ok(notNormal.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-03'));

  // Abnormal ventilatoryPattern without obstruction/restriction/severity/DLCO -> R-SEV-MINOR-02.
  const patternOnly = grade({
    normalSpirometry: false,
    ventilatoryPattern: 'obstructive',
    airflowObstruction: false,
    restriction: false,
    reducedGasTransfer: false,
    severity: ''
  });
  assert.equal(patternOnly.resultClassification, 'abnormal');
  assert.equal(patternOnly.abnormalitySeverity, 'minor');
  assert.ok(patternOnly.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-02'));

  // Severe severity without airflowObstruction/restriction -> abnormal, major (not critical), urgent (R-FU-URGENT-01), ATS/ERS severe.
  const severeOnly = grade({
    normalSpirometry: false,
    severity: 'severe',
    airflowObstruction: false,
    restriction: false
  });
  assert.equal(severeOnly.resultClassification, 'abnormal');
  assert.equal(severeOnly.abnormalitySeverity, 'major');
  assert.equal(severeOnly.reportingCategory, 'ATS/ERS severe');
  assert.equal(severeOnly.followUpUrgency, 'urgent');
  assert.equal(severeOnly.recommendation, 'specialist-referral');
  assert.ok(severeOnly.firedRules.some((r) => r.ruleId === 'R-FU-URGENT-01'));

  // Very-severe severity without obstruction/restriction -> ATS/ERS very-severe.
  assert.equal(
    grade({ normalSpirometry: false, severity: 'very-severe' }).reportingCategory,
    'ATS/ERS very-severe'
  );

  // GOLD 2 and GOLD 3 FEV1 % predicted bands.
  assert.equal(
    grade({
      normalSpirometry: false,
      airflowObstruction: true,
      severity: 'moderate',
      fev1PercentPredicted: 65
    }).reportingCategory,
    'GOLD 2 (moderate)'
  );
  assert.equal(
    grade({
      normalSpirometry: false,
      airflowObstruction: true,
      severity: 'severe',
      fev1PercentPredicted: 40,
      criticalResultCommunicated: true
    }).reportingCategory,
    'GOLD 3 (severe)'
  );

  // ATS/ERS mild and moderate without airflowObstruction.
  assert.equal(
    grade({ normalSpirometry: false, restriction: true, severity: 'mild' }).reportingCategory,
    'ATS/ERS mild'
  );
  assert.equal(
    grade({ normalSpirometry: false, restriction: true, severity: 'moderate' }).reportingCategory,
    'ATS/ERS moderate'
  );

  // Discrepancy (significantReversibility + not-tested), missing measurement (null FEV1/FVC), unexpected finding (no request ref).
  const flagsCase = grade({
    normalSpirometry: false,
    airflowObstruction: true,
    severity: 'mild',
    significantReversibility: true,
    bronchodilatorReversibility: 'not-tested',
    fev1Litres: null,
    fvcLitres: null,
    originatingRequestReference: ''
  });
  assert.ok(flagsCase.flags.some((f) => f.flagId === 'F-DISCREPANCY-001'));
  assert.ok(flagsCase.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  assert.ok(flagsCase.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));
};

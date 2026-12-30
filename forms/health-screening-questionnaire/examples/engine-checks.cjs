'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'Baseline adult, gym pre-participation screen');

  // Partially answered PAR-Q+ (some 'no', some '') returns '' clearance.
  const partialParq = structuredClone(state);
  partialParq.parq.parqBoneOrJointProblem = '';
  const rPartialParq = engine.calculateHealthScreening(partialParq);
  assert.equal(rPartialParq.parqPlusClearance, '');

  // Increasing-risk AUDIT-C triggers R-COMPOSITE-MODERATE-AUDITC.
  const incAudit = structuredClone(state);
  incAudit.smokingAlcohol.auditCFrequency = 2;
  incAudit.smokingAlcohol.auditCTypicalQuantity = 2;
  incAudit.smokingAlcohol.auditCBingeFrequency = 1;
  const rIncAudit = engine.calculateHealthScreening(incAudit);
  assert.equal(rIncAudit.auditCBand, 'increasing-risk');
  assert.equal(rIncAudit.computedRiskBand, 'moderate');
  assert.ok(rIncAudit.firedRules.some((r) => r.ruleId === 'R-COMPOSITE-MODERATE-AUDITC'));

  // Paediatric respondent (< 16) raises F-PAEDIATRIC-001 and redirects to paediatric-pathway.
  const paed = structuredClone(state);
  paed.patient.birthDate = '2015-04-10';
  const rPaed = engine.calculateHealthScreening(paed);
  assert.equal(rPaed.isPaediatric, true);
  assert.equal(rPaed.computedRiskBand, '');
  assert.equal(rPaed.computedRecommendation, 'paediatric-pathway');
  assert.ok(rPaed.flags.some((f) => f.flagId === 'F-PAEDIATRIC-001'));

  // Clinician risk-band override updates finalRiskBand and finalRecommendation.
  const overridden = structuredClone(state);
  overridden.summary.overrideRiskBand = 'high';
  overridden.summary.overrideReason = 'Clinical judgement';
  const rOver = engine.calculateHealthScreening(overridden);
  assert.equal(rOver.computedRiskBand, 'low');
  assert.equal(rOver.finalRiskBand, 'high');
  assert.equal(rOver.finalRecommendation, 'gp-review-required');

  if (side === 'svelte') {
    assert.equal(engine.riskBandDisplay(rPaed, ''), 'Not scored — paediatric');
    assert.equal(engine.riskBandDisplay(rPartialParq, ''), 'Incomplete');
    assert.equal(engine.riskBandDisplay(rIncAudit, 'moderate'), 'Moderate');
    const provIncAudit = structuredClone(incAudit);
    provIncAudit.parq.parqBoneOrJointProblem = '';
    const rProv = engine.calculateHealthScreening(provIncAudit);
    assert.equal(engine.riskBandDisplay(rProv, 'moderate'), 'At least: Moderate');

    assert.equal(engine.recommendationDisplay(''), 'Incomplete');
    assert.equal(engine.recommendationDisplay('clear-to-proceed'), 'Clear to proceed');

    const noAudit = structuredClone(state);
    noAudit.smokingAlcohol.auditCFrequency = null;
    noAudit.smokingAlcohol.auditCTypicalQuantity = null;
    noAudit.smokingAlcohol.auditCBingeFrequency = null;
    assert.equal(engine.auditCDisplay(engine.calculateHealthScreening(noAudit)), 'Not completed');
    const partAudit = structuredClone(state);
    partAudit.smokingAlcohol.auditCFrequency = 1;
    partAudit.smokingAlcohol.auditCBingeFrequency = null;
    assert.match(engine.auditCDisplay(engine.calculateHealthScreening(partAudit)), /^at least 1 \/ 12 — Incomplete$/);
    assert.equal(engine.auditCDisplay(rIncAudit), '5 / 12 — Increasing risk');
  }
};

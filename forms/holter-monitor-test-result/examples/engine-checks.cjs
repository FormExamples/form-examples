'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const normal = personas.find((p) => p.name === 'normal-24-hour-holter-complete');
  const abnormal = personas.find(
    (p) => p.name === 'abnormal-paroxysmal-af-controlled-rate-moderate-not-critical-complete'
  );
  assert.ok(normal && abnormal, 'expected personas');

  const clone = (p, overrides) => ({ ...structuredClone(p.state), ...overrides });

  // SVT without critical finding -> abnormal / moderate (R-SEV-MODERATE-02) + F-ABNORMAL-ACTION-001.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalStudy: false,
        supraventricularTachycardia: true
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'svt');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-monitoring');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-02'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-001'));
  }

  // High ventricular ectopic burden (>= 10%) -> abnormal / moderate (R-SEV-MODERATE-03).
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalStudy: false,
        ventricularEctopicPercent: 14
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'high-ectopy');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-03'));
  }

  // Predominant rhythm atrial-fibrillation without checkbox -> abnormal / moderate (not normal).
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalStudy: false,
        predominantRhythm: 'atrial-fibrillation'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'af-detected');
  }

  // Symptom-rhythm correlation alone -> abnormal / minor / recommended / routine-follow-up.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalStudy: false,
        symptomRhythmCorrelation: true
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'minor-finding');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'routine-follow-up');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
  }

  // Abnormal finding on <50% analysed recording stays abnormal (not hidden as inconclusive).
  {
    const g = engine.calculateGrade(
      clone(abnormal, {
        analysedPercent: 35
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.flags.find((f) => f.flagId === 'F-INADEQUATE-RECORDING-001')?.priority, 'high');
  }

  // Inadequate recording (<50% analysed) without abnormal finding -> inconclusive / '' severity.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalStudy: false,
        analysedPercent: 35
      })
    );
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-monitoring');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
    assert.equal(g.flags.find((f) => f.flagId === 'F-INADEQUATE-RECORDING-001')?.priority, 'high');
  }

  // Borderline recording (60% analysed) with normalStudy false -> R-CLASS-NORMAL-02 + medium flag.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalStudy: false,
        analysedPercent: 60
      })
    );
    assert.equal(g.resultClassification, 'normal');
    assert.equal(g.abnormalitySeverity, 'none');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-NORMAL-02'));
    assert.equal(g.flags.find((f) => f.flagId === 'F-INADEQUATE-RECORDING-001')?.priority, 'medium');
  }

  // Out-of-range analysedPercent or meanHeartRateBpm withholds normal.
  for (const patch of [
    { analysedPercent: -5 },
    { analysedPercent: 120 },
    { meanHeartRateBpm: 0 },
    { meanHeartRateBpm: 500 }
  ]) {
    const g = engine.calculateGrade(clone(normal, patch));
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.followUpUrgency, '');
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
  }

  // Clearing each required conclusion field withholds normal (+ F-MISSING-MEASUREMENT-001 on null mean HR).
  for (const patch of [
    { monitorType: '' },
    { analysedPercent: null },
    { predominantRhythm: '' },
    { meanHeartRateBpm: null },
    { findingsNarrative: '' },
    { impression: '' }
  ]) {
    const g = engine.calculateGrade(clone(normal, patch));
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.followUpUrgency, '');
    assert.equal(g.recommendation, '');
    if (patch.meanHeartRateBpm === null) {
      assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
    }
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const normal = personas.find((p) => p.name === 'normal-pure-tone-audiometry-complete');
  const abnormal = personas.find(
    (p) => p.name === 'abnormal-bilateral-conductive-otosclerosis-moderate-complete'
  );
  const critical = personas.find(
    (p) => p.name === 'critical-sudden-sensorineural-loss-uncommunicated-incomplete'
  );
  assert.ok(normal && abnormal && critical, 'expected personas');

  const clone = (p, overrides) => ({ ...structuredClone(p.state), ...overrides });

  // Severe/profound loss (worst PTA >= 71) -> abnormal / major / urgent / specialist-referral.
  {
    const g = engine.calculateGrade(
      clone(abnormal, {
        pureToneAverageRightDb: 82,
        pureToneAverageLeftDb: 74,
        conductiveComponent: false,
        hearingLossTypeRight: 'sensorineural',
        hearingLossTypeLeft: 'sensorineural',
        hearingLossSeverityRight: 'severe',
        hearingLossSeverityLeft: 'severe'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'major');
    assert.equal(g.reportingCategory, 'severe-profound');
    assert.equal(g.followUpUrgency, 'urgent');
    assert.equal(g.recommendation, 'specialist-referral');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MAJOR-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-URGENT-01'));
  }

  // Moderate loss (worst PTA 41-70) -> abnormal / moderate / recommended / specialist-referral.
  {
    const g = engine.calculateGrade(
      clone(abnormal, {
        pureToneAverageRightDb: 55,
        pureToneAverageLeftDb: 48,
        conductiveComponent: false,
        hearingLossTypeRight: 'sensorineural',
        hearingLossTypeLeft: 'sensorineural',
        hearingLossSeverityRight: 'moderate',
        hearingLossSeverityLeft: 'moderate'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'moderate-loss');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
  }

  // Hearing loss present without PTA -> moderate / actionable-finding + missing-measurement flag.
  {
    const g = engine.calculateGrade(
      clone(abnormal, {
        pureToneAverageRightDb: null,
        pureToneAverageLeftDb: null,
        conductiveComponent: false
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'actionable-finding');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-COMP-MEASUREMENTS-01'));
  }

  // Mild PTA (21-40) without actionable checkboxes -> abnormal / minor / mild-loss / routine-follow-up.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalHearing: false,
        pureToneAverageRightDb: 28,
        pureToneAverageLeftDb: 18
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'mild-loss');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'routine-follow-up');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
  }

  // Structured per-ear severity/type without checkboxes or elevated PTA -> abnormal / minor (not normal).
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalHearing: false,
        hearingLossSeverityRight: 'mild',
        hearingLossTypeRight: 'sensorineural'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'abnormal');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-02'));
  }

  // Poor reliability (both with and without impression) -> inconclusive / '' severity / further-imaging.
  for (const impression of ['', 'Unable to obtain reliable thresholds.']) {
    const g = engine.calculateGrade(
      clone(normal, {
        testReliability: 'poor',
        normalHearing: false,
        impression
      })
    );
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-imaging');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
    const unreliable = g.flags.find((f) => f.flagId === 'F-UNRELIABLE-TEST-001');
    assert.equal(unreliable?.priority, 'high');
  }

  // Fair reliability with complete normal findings -> R-CLASS-NORMAL-02 when normalHearing is false + medium flag.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        testReliability: 'fair',
        normalHearing: false
      })
    );
    assert.equal(g.resultClassification, 'normal');
    assert.equal(g.abnormalitySeverity, 'none');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-NORMAL-02'));
    const unreliable = g.flags.find((f) => f.flagId === 'F-UNRELIABLE-TEST-001');
    assert.equal(unreliable?.priority, 'medium');
  }

  // Isolated asymmetricLoss (without suddenSensorineuralLoss) -> critical-alert with retrocochlear MRI action.
  {
    const g = engine.calculateGrade(
      clone(critical, {
        suddenSensorineuralLoss: false,
        criticalResultCommunicated: true
      })
    );
    assert.equal(g.resultClassification, 'critical');
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.match(g.recommendedAction, /MRI of the internal auditory meatus/);
    assert.ok(!g.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-002'));
  }

  // Out-of-range PTA (-20 or 150) is rejected from supporting a normal result.
  for (const badPta of [-20, 150]) {
    const g = engine.calculateGrade(clone(normal, { pureToneAverageRightDb: badPta }));
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.followUpUrgency, '');
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
  }

  // Clearing each required conclusion field withholds normal.
  for (const patch of [
    { testType: '' },
    { testReliability: '' },
    { findingsNarrative: '' },
    { impression: '' }
  ]) {
    const g = engine.calculateGrade(clone(normal, patch));
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.followUpUrgency, '');
    assert.equal(g.recommendation, '');
  }
};

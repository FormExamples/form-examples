'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const normal = personas.find((p) => p.name === 'normal-benign-melanocytic-naevus-complete');
  const abnormal = personas.find(
    (p) => p.name === 'abnormal-expected-colorectal-adenocarcinoma-moderate-not-critical-complete'
  );
  assert.ok(normal && abnormal, 'expected personas');

  const clone = (p, overrides) => ({ ...structuredClone(p.state), ...overrides });

  // High-grade malignancy + custom reportingCategory + missing pT stage -> abnormal / major / urgent.
  {
    const g = engine.calculateGrade(
      clone(abnormal, {
        histologicalGrade: 'poorly-differentiated',
        tnmPt: '',
        reportingCategory: 'RCPath G3 colorectal'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'major');
    assert.equal(g.reportingCategory, 'RCPath G3 colorectal');
    assert.equal(g.followUpUrgency, 'urgent');
    assert.equal(g.recommendation, 'specialist-referral');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MAJOR-02'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  }

  // Confirmed malignancy on an inadequate specimen stays abnormal (not hidden as inconclusive).
  {
    const g = engine.calculateGrade(
      clone(abnormal, {
        specimenAdequacy: 'inadequate'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.followUpUrgency, 'urgent');
    const techFlag = g.flags.find((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001');
    assert.equal(techFlag?.priority, 'high');
  }

  // Inadequate specimen with no abnormal finding -> inconclusive / '' severity / further-testing.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        specimenAdequacy: 'inadequate'
      })
    );
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-testing');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
    assert.equal(g.flags.find((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001')?.priority, 'high');
  }

  // Suboptimal specimen with no diagnosis -> inconclusive (R-CLASS-INCONCLUSIVE-02) + medium tech flag.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        specimenAdequacy: 'suboptimal',
        diagnosis: ''
      })
    );
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'further-testing');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
    assert.equal(g.flags.find((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001')?.priority, 'medium');
  }

  // Close margin or lymphovascular invasion without malignancy -> abnormal / minor / recommended / routine-follow-up.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        resectionMargins: 'close',
        lymphovascularInvasion: true
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'borderline');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'routine-follow-up');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-02'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
  }

  // Structured tumour field without malignancyPresent checkbox -> abnormal (not normal).
  {
    const g = engine.calculateGrade(
      clone(normal, {
        tumourType: 'adenocarcinoma',
        histologicalGrade: 'well-differentiated'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.followUpUrgency, 'recommended');
  }

  // Involved margin without malignancyPresent -> critical + F-ABNORMAL-ACTION-002.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        resectionMargins: 'involved',
        criticalResultCommunicated: true
      })
    );
    assert.equal(g.resultClassification, 'critical');
    assert.equal(g.abnormalitySeverity, 'major');
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.ok(g.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-002'));
    assert.ok(!g.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-002'));
  }

  // Clearing each required conclusion field withholds normal.
  for (const patch of [
    { specimenType: '' },
    { specimenSite: '' },
    { specimenAdequacy: '' },
    { microscopicDescription: '' },
    { diagnosis: '' },
    { impression: '' }
  ]) {
    const g = engine.calculateGrade(clone(normal, patch));
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.followUpUrgency, '');
    assert.equal(g.recommendation, '');
  }
};

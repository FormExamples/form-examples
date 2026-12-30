'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const normal = personas.find((p) => p.name === 'normal-clear-csf-complete');
  const viral = personas.find(
    (p) => p.name === 'abnormal-viral-meningitis-pattern-moderate-not-critical-complete'
  );
  assert.ok(normal && viral, 'expected personas');

  const clone = (p, overrides) => ({ ...structuredClone(p.state), ...overrides });

  // Heavily blood-stained tap without abnormal/critical finding -> inconclusive / '' severity / further-imaging + F-INADEQUATE-TECHNIQUE-001.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalCsf: false,
        csfAppearance: 'blood-stained',
        csfRedCellCount: 150000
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
    assert.ok(g.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001'));
  }

  // Positive xanthochromia -> abnormal / moderate / SAH-pattern + F-URGENT-REFERRAL-001.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalCsf: false,
        csfAppearance: 'xanthochromic',
        xanthochromia: 'positive'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
    assert.equal(g.reportingCategory, 'SAH-pattern');
    assert.ok(g.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));
  }

  // Turbid appearance alone without checkboxes -> abnormal / moderate (not normal).
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalCsf: false,
        csfAppearance: 'turbid'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'moderate');
  }

  // Cloudy appearance alone without checkboxes -> abnormal / minor / recommended / routine-follow-up.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalCsf: false,
        csfAppearance: 'cloudy'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.followUpUrgency, 'recommended');
    assert.equal(g.recommendation, 'routine-follow-up');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
  }

  // Isolated positive oligoclonal bands -> abnormal / minor / inflammatory-demyelinating + F-UNEXPECTED-FINDING-001.
  {
    const g = engine.calculateGrade(
      clone(normal, {
        normalCsf: false,
        oligoclonalBands: 'positive'
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.equal(g.abnormalitySeverity, 'minor');
    assert.equal(g.reportingCategory, 'inflammatory-demyelinating');
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));
  }

  // Isolated pleocytosis and isolated raisedProtein derive their own reporting categories.
  {
    const gPleo = engine.calculateGrade(clone(normal, { normalCsf: false, pleocytosis: true }));
    assert.equal(gPleo.reportingCategory, 'pleocytosis');
    assert.equal(gPleo.abnormalitySeverity, 'minor');

    const gProt = engine.calculateGrade(clone(normal, { normalCsf: false, raisedProtein: true }));
    assert.equal(gProt.reportingCategory, 'raised-protein');
    assert.equal(gProt.abnormalitySeverity, 'minor');
  }

  // Viral pattern with missing CSF white cell count -> F-MISSING-MEASUREMENT-001.
  {
    const g = engine.calculateGrade(
      clone(viral, {
        csfWhiteCellCount: null,
        csfRedCellCount: null
      })
    );
    assert.equal(g.resultClassification, 'abnormal');
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-COMP-CELLCOUNTS-01'));
  }

  // Out-of-range / negative numeric CSF values withhold normal.
  for (const patch of [
    { csfWhiteCellCount: -1 },
    { csfProteinGL: -0.5 },
    { csfGlucoseMmolL: -1 }
  ]) {
    const g = engine.calculateGrade(clone(normal, patch));
    assert.equal(g.resultClassification, '');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.followUpUrgency, '');
    assert.ok(g.flags.some((f) => f.flagId === 'F-INCOMPLETE-REPORT-001'));
  }

  // Clearing each required conclusion field withholds normal.
  for (const patch of [
    { csfAppearance: '' },
    { csfWhiteCellCount: null },
    { csfProteinGL: null },
    { csfGlucoseMmolL: null },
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

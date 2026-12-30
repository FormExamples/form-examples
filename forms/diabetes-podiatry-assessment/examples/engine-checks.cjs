'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Renal replacement therapy elevates low-risk feet to high overall risk.
  {
    const s = clone((d) => {
      d.riskFactors.onRenalReplacementTherapy = 'yes';
    });
    const g = engine.calculateGrade(s);
    assert.equal(g.overallRisk, 'high');
    assert.equal(g.reviewPathway, 'high-risk-review');
  }

  // Critical limb ischaemia and previous major amputation flags.
  {
    const s = clone((d) => {
      d.rightFoot.activeUlcer = 'yes';
      d.rightFoot.ulcerSeverity = 'critical-ischaemia';
      d.leftFoot.previousAmputation = 'major';
    });
    const g = engine.calculateGrade(s);
    const flags = engine.detectFlaggedIssues(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-CRITICAL-ISCHAEMIA-001'));
    assert.ok(ids.has('F-PREVIOUS-MAJOR-AMPUTATION-001'));
  }
};

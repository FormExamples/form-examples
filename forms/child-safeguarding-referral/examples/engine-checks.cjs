'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');
  const grade = engine.gradeReferral || engine.calculateSafeguardingGrade;
  assert.equal(typeof grade, 'function');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Mandatory fields present, recommended field missing -> partial status.
  {
    const s = clone((d) => {
      d.child.childAddress = '';
    });
    const g = grade(s);
    assert.equal(g.status, 'partial');
    assert.equal(g.urgency, 'standard');
  }

  // Other children at risk -> urgent and F-OTHER-CHILDREN-AT-RISK-001 flag.
  {
    const s = clone((d) => {
      d.risk.otherChildrenAtRisk = 'yes';
    });
    const g = grade(s);
    assert.equal(g.urgency, 'urgent');
    const flags = engine.detectFlaggedIssues(s);
    assert.ok(flags.some((f) => f.id === 'F-OTHER-CHILDREN-AT-RISK-001'));
  }
};

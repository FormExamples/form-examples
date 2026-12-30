'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Duplicate drug across line items (without a duplication discrepancy) + unintentional non-high-risk discrepancy.
  {
    const s = structuredClone(base.state);
    s.lineItems.push({
      listSource: 'inpatient',
      drugName: 'Amlodipine',
      dose: '5 mg',
      route: 'oral',
      frequency: 'once daily',
      highRiskClass: 'none'
    });
    s.discrepancies = [
      {
        discrepancyType: 'omission',
        intentional: 'no',
        bpmhItemRef: 'Amlodipine 5 mg',
        inpatientItemRef: '',
        intendedAction: 'restart',
        rationale: 'Omitted on admission'
      }
    ];
    const g = engine.calculateReconciliation(s);
    assert.equal(g.status, 'discrepancies-outstanding');
    assert.equal(g.unintentionalCount, 1);
    assert.equal(g.highRiskUnintentionalCount, 0);

    const flags = engine.detectFlaggedIssues(s, g);
    assert.ok(flags.some((f) => f.id === 'F-THERAPEUTIC-DUPLICATION-001'));
    assert.ok(flags.some((f) => f.id === 'F-UNINTENTIONAL-OUTSTANDING-001'));

    if (typeof engine.gradeReconciliation === 'function') {
      const full = engine.gradeReconciliation(s);
      assert.equal(full.status, 'discrepancies-outstanding');
      assert.ok(full.flaggedIssues.some((f) => f.id === 'F-UNINTENTIONAL-OUTSTANDING-001'));
    }
  }
};

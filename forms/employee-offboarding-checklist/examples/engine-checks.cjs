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

  // Optional item outstanding with no mandatory blocker -> partial outcome,
  // and data download audit not performed -> FLAG-AC-003.
  {
    const s = clone((d) => {
      d.exitInterview.interviewCompleted = 'no';
      d.accessRevocation.dataDownloadAuditPerformed = 'no';
    });
    const g = engine.validateChecklist(s);
    assert.equal(g.outcome, 'partial');
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-AC-003'));
  }
};

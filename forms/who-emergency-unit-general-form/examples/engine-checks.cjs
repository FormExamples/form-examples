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

  // Admit with admitWard === 'ot' exercises all three admitWard checks; DOA, AVPU=P, low SBP, fever, LWBS.
  {
    const s = clone((d) => {
      d.chiefComplaintAndVitals.deadOnArrival = true;
      d.chiefComplaintAndVitals.initialVitals.bpSystolic = 80;
      d.chiefComplaintAndVitals.initialVitals.tempC = 39.5;
      d.disability.avpu = 'P';
      d.disposition.disposition = 'admit';
      d.disposition.admitWard = 'ot';
      d.disposition.leftWithoutBeingSeen = true;
    });
    const v = engine.validateEuGeneral(s);
    assert.ok(v);

    const flags = engine.detectFlaggedIssues(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of ['FLAG-DOA', 'FLAG-AVPU-P', 'FLAG-VIT-SBP-LOW', 'FLAG-VIT-TEMP', 'FLAG-LWBS']) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }

    if (typeof engine.gradeEuGeneral === 'function') {
      const gr = engine.gradeEuGeneral(s);
      assert.ok(gr && Array.isArray(gr.flags) && gr.flags.length >= 5);
    }
  }

  // Died with diedCause recorded -> exercises truthy hasText(diedCause) branch.
  {
    const s = clone((d) => {
      d.disposition.disposition = 'died';
      d.disposition.diedCause = 'Septic shock';
    });
    const flags = engine.detectFlaggedIssues(s);
    assert.ok(flags.some((f) => f.message.includes('Septic shock')));
  }
};

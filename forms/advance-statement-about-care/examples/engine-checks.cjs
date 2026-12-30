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

  // Spiritual beliefs without religious beliefs satisfies VB-003; conflicting resuscitation/ventilation wishes triggers FLAG-CONFLICT-001.
  {
    const s = clone((d) => {
      d.valuesBeliefs.religiousBeliefs = '';
      d.valuesBeliefs.spiritualBeliefs = 'Humanist values';
      d.medicalTreatmentWishes.resuscitationWishes = 'Do not attempt resuscitation';
      d.medicalTreatmentWishes.ventilationWishes = 'I would like mechanical ventilation if reversible';
    });
    const g = engine.calculateCompleteness(s);
    assert.ok(!g.missingSections.some((m) => m.id === 'VB-003'));
    assert.ok(g.flaggedIssues.some((f) => f.id === 'FLAG-CONFLICT-001'));
  }

  // Wholly blank statement -> incomplete + missing contact, HCP, medical wishes, and context flags.
  {
    const blank = clone((d) => {
      for (const section of Object.values(d)) {
        for (const [k, v] of Object.entries(section)) {
          section[k] = Array.isArray(v) ? [] : '';
        }
      }
    });
    const g = engine.calculateCompleteness(blank);
    assert.equal(g.level, 'incomplete');
    assert.equal(g.completedCount, 0);
    for (const id of [
      'FLAG-CONTACT-001',
      'FLAG-HCP-001',
      'FLAG-MED-001',
      'FLAG-MED-002',
      'FLAG-CONTEXT-001'
    ]) {
      assert.ok(g.flaggedIssues.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Malformed nested section triggers rule-evaluation catch fallback and records missing rules safely.
  {
    const broken = clone((d) => {
      d.valuesBeliefs = null;
    });
    const origWarn = console.warn;
    console.warn = () => {};
    try {
      const g = engine.calculateCompleteness(broken);
      assert.ok(g.missingSections.some((m) => m.id === 'VB-001'));
    } finally {
      console.warn = origWarn;
    }
  }
};

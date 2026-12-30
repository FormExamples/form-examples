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

  // Poor composite band (score 40 -> poor) + poor domains + probably-leave retention + PII text + null eNPS.
  {
    const s = clone((d) => {
      for (const [sec, obj] of Object.entries(d)) {
        if (sec === 'demographics' || sec === 'overall') continue;
        for (const [k, v] of Object.entries(obj)) {
          if (typeof v === 'number') obj[k] = 2;
        }
      }
      d.overall.retentionIntent = 'probably-leave-12-months';
      d.overall.recommendScore = null;
      d.overall.otherComments = 'Please reach out to alice.smith@example.com';
    });
    const g = engine.gradeSatisfaction(s);
    assert.equal(g.category, 'poor');
    assert.equal(g.eNPS.score, null);
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-COMPOSITE-POOR'));
    assert.ok(ids.has('FLAG-DOMAIN-POOR-management'));
    assert.ok(ids.has('FLAG-RETENTION-PROBABLY-LEAVE'));
    assert.ok(ids.has('FLAG-TEXT-PII'));
  }

  // Management strong-disagree item while management domain stays above poor,
  // plus leaving-within-6-months retention and out-of-range eNPS score.
  {
    const s = clone((d) => {
      d.management.mg1 = 1;
      d.overall.retentionIntent = 'leaving-within-6-months';
      d.overall.recommendScore = 99;
    });
    const g = engine.gradeSatisfaction(s);
    assert.equal(g.eNPS.score, null);
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-MGMT-STRONG-DISAGREE'));
    assert.ok(ids.has('FLAG-RETENTION-LEAVING'));
  }
};

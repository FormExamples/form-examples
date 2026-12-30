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

  // All domains blank -> compositeScore null.
  {
    const s = clone((d) => {
      for (const dom of ['leadership', 'psychSafety', 'inclusion', 'communication', 'collaboration', 'recognition', 'wellbeing', 'career']) {
        for (const k of Object.keys(d[dom])) d[dom][k] = null;
      }
    });
    const g = engine.gradeClimate(s);
    assert.equal(g.compositeScore, null);
  }

  // Strained composite & domains (score 2 -> 25/100 -> strained), recommendAsPlaceToWork = 'probably-not', PII in comment.
  {
    const s = clone((d) => {
      for (const dom of ['leadership', 'psychSafety', 'inclusion', 'communication', 'collaboration', 'recognition', 'wellbeing', 'career']) {
        for (const k of Object.keys(d[dom])) d[dom][k] = 2;
      }
      d.overall.recommendAsPlaceToWork = 'probably-not';
      d.overall.otherComments = 'Contact me at jane.doe@example.com about this.';
    });
    const g = engine.gradeClimate(s);
    assert.equal(g.category, 'strained');
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-COMPOSITE-STRAINED'));
    assert.ok(ids.has('FLAG-DOMAIN-STRAINED-leadership'));
    assert.ok(ids.has('FLAG-RECOMMEND-RISK'));
    assert.ok(ids.has('FLAG-TEXT-PII'));
  }

  // Leadership strong disagree on 1 item while leadership domain stays healthy/developing (not strained/critical).
  {
    const s = clone((d) => {
      for (const dom of ['leadership', 'psychSafety', 'inclusion', 'communication', 'collaboration', 'recognition', 'wellbeing', 'career']) {
        for (const k of Object.keys(d[dom])) d[dom][k] = 5;
      }
      d.leadership.ld1 = 1;
    });
    const g = engine.gradeClimate(s);
    assert.notEqual(g.domainScores.leadership.category, 'strained');
    assert.notEqual(g.domainScores.leadership.category, 'critical');
    const flags = engine.detectAdditionalFlags(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-LEADERSHIP-STRONG-DISAGREE'));
  }
};

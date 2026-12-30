'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Exercise all four response-option scales in getResponseOptions.
  assert.equal(engine.getResponseOptions(1)[0].label, 'No difficulty');
  assert.equal(engine.getResponseOptions(22)[0].label, 'Not at all');
  assert.equal(engine.getResponseOptions(24)[0].label, 'None');
  assert.equal(engine.getResponseOptions(27)[0].label, 'None / Strongly disagree');

  // Fewer than 27 answered DASH items -> insufficient responses.
  {
    const s = structuredClone(base.state);
    s.dashQuestionnaire.q1 = null;
    s.dashQuestionnaire.q2 = null;
    s.dashQuestionnaire.q3 = null;
    s.dashQuestionnaire.q4 = null;
    const g = engine.calculateDASH(s);
    assert.equal(g.dashScore, null);
    assert.match(g.dashCategoryLabel, /Insufficient responses/);
  }
};

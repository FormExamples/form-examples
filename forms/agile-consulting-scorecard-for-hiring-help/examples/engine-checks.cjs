'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const high = personas[0];
  assert.ok(high, 'expected first persona');

  // HTML blank scorecard factory.
  if (typeof engine.emptyScorecard === 'function') {
    const blank = engine.emptyScorecard();
    const g = engine.gradeScorecard(blank);
    assert.equal(g.scoreTotal, 0);
    assert.equal(g.computedBand, '');
  }

  // Svelte diff, pre-tender summary, and recommended actions helpers.
  if (typeof engine.diffAssessments === 'function') {
    const before = structuredClone(high.state);
    const after = structuredClone(high.state);
    before.manifesto.m1.done = true;
    after.manifesto.m1.done = false; // regressed
    before.manifesto.m2.done = false;
    after.manifesto.m2.done = true; // improved
    before.principles.p1.done = null;
    after.principles.p1.done = false; // answered
    before.principles.p2.done = false;
    after.principles.p2.done = null; // cleared

    const diff = engine.diffAssessments(before, after);
    assert.ok(diff.regressed.some((i) => i.itemKey === 'm1'));
    assert.ok(diff.improved.some((i) => i.itemKey === 'm2'));
    assert.equal(diff.items.find((i) => i.itemKey === 'p1').change, 'answered');
    assert.equal(diff.items.find((i) => i.itemKey === 'p2').change, 'cleared');
    assert.equal(diff.items.find((i) => i.itemKey === 'p3').change, 'unchanged');

    if (typeof engine.toPreTenderSummary === 'function') {
      const grade = engine.gradeScorecard(after);
      const summary = engine.toPreTenderSummary(after, grade);
      assert.equal(summary.$schemaVersion, 1);
      assert.equal(summary.score.total, grade.scoreTotal);
    }

    if (typeof engine.getRecommendedActions === 'function') {
      const actions = engine.getRecommendedActions(after);
      assert.ok(actions.some((a) => a.itemKey === 'm1'));
      assert.ok(actions.some((a) => a.itemKey === 'p1'));
      assert.ok(!actions.some((a) => a.itemKey === 'p2'));
    }
  }
};

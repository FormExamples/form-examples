'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, _personas, side) => {
  if (side === 'html') {
    const blank = engine.emptyIssue();
    assert.equal(blank.scores.scoreByPriorityRank, null);
    assert.equal(blank.scores.scoreByFailureCondition, '');
    const rBlank = engine.gradeIssue(blank);
    assert.equal(engine.priorityDisplay(rBlank), 'Incomplete');
    assert.equal(engine.priorityDisplay({ compositePriority: 'high', provisional: false }), 'high');
    assert.equal(engine.priorityDisplay({ compositePriority: 'high', provisional: true }), 'At least: high');
  }
};

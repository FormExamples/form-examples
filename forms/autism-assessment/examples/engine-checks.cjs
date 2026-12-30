'use strict';

const assert = require('node:assert/strict');

module.exports = (engine) => {
  // Exercise HTML aq10ScoreFromResponse helper directly across empty, agree, and disagree directions.
  if (typeof engine.aq10ScoreFromResponse === 'function') {
    assert.equal(engine.aq10ScoreFromResponse(1, ''), null);
    assert.equal(engine.aq10ScoreFromResponse(1, 'definitely-agree'), 1);
    assert.equal(engine.aq10ScoreFromResponse(1, 'definitely-disagree'), 0);
    assert.equal(engine.aq10ScoreFromResponse(2, 'definitely-disagree'), 1);
    assert.equal(engine.aq10ScoreFromResponse(2, 'definitely-agree'), 0);
  }
};

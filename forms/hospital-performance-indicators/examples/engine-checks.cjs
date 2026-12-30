'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, _personas, side) => {
  if (side === 'svelte') {
    assert.ok(engine.indicatorsForCategory(1).length > 0);
    assert.equal(engine.indicatorById('1.1')?.id, '1.1');
    assert.equal(engine.indicatorById('99.99'), undefined);
    assert.ok(engine.categoryTitleFor(1).length > 0);
    assert.equal(engine.categoryTitleFor(999), '');
  }
};

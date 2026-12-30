'use strict';

const assert = require('node:assert/strict');

module.exports = (engine) => {
  // Exercise mJOA band label formatting for incomplete, provisional, and complete bands.
  assert.equal(engine.mjoaBandLabel({ band: '', provisional: false }), 'Incomplete');
  assert.equal(engine.mjoaBandLabel({ band: 'moderate', provisional: true }), 'At least: Moderate myelopathy');
  assert.equal(engine.mjoaBandLabel({ band: 'mild', provisional: false }), 'Mild myelopathy');

  // Exercise NDI band label formatting for incomplete, provisional, and complete bands.
  assert.equal(engine.ndiBandLabel({ band: '', provisional: false }), 'Incomplete');
  assert.equal(engine.ndiBandLabel({ band: 'mild', provisional: true }), 'At least: Mild disability');
  assert.equal(engine.ndiBandLabel({ band: 'no-disability', provisional: false }), 'No disability');
};

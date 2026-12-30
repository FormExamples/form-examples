'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-complete-study');

  // Direct axis check for major non-critical urgency branch in gradeFollowUp.
  const urgentFu = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgentFu.followUpUrgency, 'urgent');
  assert.equal(urgentFu.firedRules[0].ruleId, 'R-FU-URGENT-01');

  // Helper check when exported on HTML engine.
  if (typeof engine.isNormalStudy === 'function') {
    assert.equal(engine.isNormalStudy(state), true);
    assert.equal(engine.isNormalStudy({ ...state, focalSlowing: true }), false);
  }
};

'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find(
    (p) => p.name === 'all-negative-flag-not-required-for-normal-classification'
  );
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Specific IgE results satisfy the allergens/measurements completeness section when prick fields are empty.
  const igeOnly = grade({
    allergensTested: '',
    whealSizes: '',
    specificIgeResults: 'Peanut IgE < 0.1 kUA/L'
  });
  assert.equal(igeOnly.resultClassification, 'normal');
  assert.equal(igeOnly.reportCompletenessPercent, 100);

  // Positive reaction without originating request reference -> F-UNEXPECTED-FINDING-001.
  const noRequest = grade({
    positiveReactions: true,
    originatingRequestReference: ''
  });
  assert.equal(noRequest.resultClassification, 'abnormal');
  assert.equal(noRequest.abnormalitySeverity, 'minor');
  assert.ok(noRequest.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Direct axis check for major non-critical urgency branch in gradeFollowUp.
  const urgentFu = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgentFu.followUpUrgency, 'urgent');
  assert.equal(urgentFu.firedRules[0].ruleId, 'R-FU-URGENT-01');

  // Helper check when exported on HTML engine.
  if (typeof engine.hasAnyAbnormalFinding === 'function') {
    assert.equal(engine.hasAnyAbnormalFinding(state), false);
    assert.equal(engine.hasAnyAbnormalFinding({ ...state, positiveReactions: true }), true);
  }
};

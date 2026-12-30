'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-complete-study');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Poor recording quality with no impression -> inconclusive (R-CLASS-INCONCLUSIVE-01, R-SEV-NONE-02, R-FU-RECOMMENDED-02) + F-INADEQUATE-TECHNIQUE-001.
  const poor = grade({ recordingQuality: 'poor', impression: '' });
  assert.equal(poor.resultClassification, 'inconclusive');
  assert.equal(poor.abnormalitySeverity, 'none');
  assert.equal(poor.reportingCategory, 'indeterminate');
  assert.equal(poor.followUpUrgency, 'recommended');
  assert.equal(poor.recommendation, 'further-imaging');
  assert.ok(poor.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
  assert.ok(poor.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
  assert.ok(poor.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
  assert.ok(
    poor.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );
};

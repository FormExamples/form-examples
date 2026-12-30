'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-bone-density');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Limited examination without impression -> inconclusive (R-CLASS-INCONCLUSIVE-02), medium inadequate-technique flag.
  const limited = grade({ examinationAdequacy: 'limited', impression: '' });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.equal(limited.abnormalitySeverity, 'none');
  assert.equal(limited.reportingCategory, 'indeterminate');
  assert.equal(limited.followUpUrgency, 'recommended');
  assert.ok(limited.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
  assert.ok(
    limited.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Explicit severe-osteoporosis with vertebral fracture and non-osteoporotic T-score -> critical + uncommunicated F-CRITICAL-RESULT-002.
  const severeUncomm = grade({
    lowestTScore: -1.8,
    whoClassification: 'severe-osteoporosis',
    vertebralFractureIdentified: true,
    criticalResultCommunicated: false
  });
  assert.equal(severeUncomm.resultClassification, 'critical');
  assert.equal(severeUncomm.abnormalitySeverity, 'major');
  assert.equal(severeUncomm.reportingCategory, 'severe-osteoporosis');
  assert.equal(severeUncomm.followUpUrgency, 'critical-alert');
  assert.ok(severeUncomm.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-001'));
  assert.ok(severeUncomm.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-002'));

  // Helper check when exported on HTML engine.
  if (typeof engine.hasOsteopenia === 'function') {
    assert.equal(engine.hasOsteopenia(state), false);
    assert.equal(
      engine.hasOsteopenia({ ...state, lowestTScore: -1.7, whoClassification: 'osteopenia' }),
      true
    );
  }
};

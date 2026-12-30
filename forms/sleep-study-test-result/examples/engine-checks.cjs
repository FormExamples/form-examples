'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-home-sleep-apnoea-test-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Failed study -> inconclusive (R-CLASS-INCONCLUSIVE-01, R-SEV-NONE-02, R-FU-RECOMMENDED-02) + high inadequate-technique flag.
  const failed = grade({ studyAdequacy: 'failed' });
  assert.equal(failed.resultClassification, 'inconclusive');
  assert.equal(failed.abnormalitySeverity, 'none');
  assert.equal(failed.reportingCategory, 'Indeterminate');
  assert.equal(failed.followUpUrgency, 'recommended');
  assert.ok(failed.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
  assert.ok(failed.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
  assert.ok(failed.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
  assert.ok(
    failed.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high')
  );

  // Limited study without impression -> inconclusive (R-CLASS-INCONCLUSIVE-02), medium inadequate-technique flag.
  const limited = grade({ studyAdequacy: 'limited', impression: '' });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.ok(limited.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
  assert.ok(
    limited.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Periodic limb movements only -> R-CLASS-ABNORMAL-02, R-SEV-MINOR-02, R-FU-RECOMMENDED-03 (PLM pathway), F-INCIDENTAL-FINDING-001.
  const plm = grade({ periodicLimbMovements: true });
  assert.equal(plm.resultClassification, 'abnormal');
  assert.equal(plm.abnormalitySeverity, 'minor');
  assert.equal(plm.reportingCategory, 'Periodic limb movements');
  assert.equal(plm.followUpUrgency, 'recommended');
  assert.ok(plm.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-02'));
  assert.ok(plm.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-02'));
  assert.ok(plm.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
  assert.ok(plm.flags.some((f) => f.flagId === 'F-INCIDENTAL-FINDING-001'));

  // Mild OSA (AHI 5 to <15) -> R-SEV-MINOR-01, R-FU-RECOMMENDED-03 (conservative OSA pathway).
  const mild = grade({ apnoeaHypopnoeaIndex: 10, obstructiveSleepApnoea: true });
  assert.equal(mild.resultClassification, 'abnormal');
  assert.equal(mild.abnormalitySeverity, 'minor');
  assert.equal(mild.reportingCategory, 'Mild OSA (AHI 5 to <15)');
  assert.equal(mild.followUpUrgency, 'recommended');
  assert.ok(mild.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));

  // Moderate OSA + central sleep apnoea without originating request -> R-SEV-MODERATE-01, R-FU-RECOMMENDED-01, urgent-referral + unexpected-finding flags.
  const moderate = grade({
    apnoeaHypopnoeaIndex: 20,
    centralSleepApnoea: true,
    originatingRequestReference: ''
  });
  assert.equal(moderate.resultClassification, 'abnormal');
  assert.equal(moderate.abnormalitySeverity, 'moderate');
  assert.equal(moderate.reportingCategory, 'Moderate OSA (AHI 15 to <30)');
  assert.equal(moderate.followUpUrgency, 'recommended');
  assert.ok(moderate.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
  assert.ok(moderate.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
  assert.ok(moderate.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));
  assert.ok(moderate.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Actigraphy without AHI -> normal with 'AHI not recorded' category and F-MISSING-MEASUREMENT-001.
  const actigraphy = grade({ studyType: 'actigraphy', apnoeaHypopnoeaIndex: null });
  assert.equal(actigraphy.resultClassification, 'normal');
  assert.equal(actigraphy.reportingCategory, 'AHI not recorded');
  assert.ok(actigraphy.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
};

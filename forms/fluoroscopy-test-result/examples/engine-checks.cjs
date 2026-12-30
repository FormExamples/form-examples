'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-barium-swallow-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Non-diagnostic examination -> inconclusive (R-CLASS-INCONCLUSIVE-01, R-SEV-NONE-02, R-FU-RECOMMENDED-02) + high inadequate-technique flag.
  const nonDiag = grade({ examinationAdequacy: 'non-diagnostic' });
  assert.equal(nonDiag.resultClassification, 'inconclusive');
  assert.equal(nonDiag.abnormalitySeverity, 'none');
  assert.equal(nonDiag.reportingCategory, 'indeterminate');
  assert.equal(nonDiag.followUpUrgency, 'recommended');
  assert.equal(nonDiag.recommendation, 'further-imaging');
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
  assert.ok(
    nonDiag.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high')
  );

  // Limited examination without impression -> inconclusive (R-CLASS-INCONCLUSIVE-02), medium inadequate-technique flag.
  const limited = grade({ examinationAdequacy: 'limited', impression: '' });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.ok(limited.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
  assert.ok(
    limited.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Actionable moderate finding (stricture without request ref) -> R-SEV-MODERATE-01, R-FU-RECOMMENDED-01, urgent-referral + unexpected-finding flags.
  const stricture = grade({ stricture: true, originatingRequestReference: '' });
  assert.equal(stricture.resultClassification, 'abnormal');
  assert.equal(stricture.abnormalitySeverity, 'moderate');
  assert.equal(stricture.reportingCategory, 'actionable-finding');
  assert.equal(stricture.followUpUrgency, 'recommended');
  assert.ok(stricture.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
  assert.ok(stricture.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
  assert.ok(stricture.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));
  assert.ok(stricture.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Isolated reflux -> abnormal, minor (R-SEV-MINOR-02, reportingCategory 'reflux').
  const reflux = grade({ reflux: true });
  assert.equal(reflux.resultClassification, 'abnormal');
  assert.equal(reflux.abnormalitySeverity, 'minor');
  assert.equal(reflux.reportingCategory, 'reflux');
  assert.ok(reflux.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-02'));

  // Incidental finding only -> R-CLASS-ABNORMAL-02, R-SEV-MINOR-01, R-FU-RECOMMENDED-03, F-INCIDENTAL-FINDING-001.
  const incidental = grade({ incidentalFinding: true });
  assert.equal(incidental.resultClassification, 'abnormal');
  assert.equal(incidental.abnormalitySeverity, 'minor');
  assert.equal(incidental.reportingCategory, 'incidental');
  assert.equal(incidental.followUpUrgency, 'recommended');
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-02'));
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
  assert.ok(incidental.flags.some((f) => f.flagId === 'F-INCIDENTAL-FINDING-001'));
};

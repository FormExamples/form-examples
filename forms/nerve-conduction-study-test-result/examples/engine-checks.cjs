'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-bilateral-upper-limb-ncs-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Severe acute demyelinating peripheral neuropathy (GBS pattern) -> critical (non-MND branch).
  const gbs = grade({
    peripheralNeuropathy: true,
    severity: 'severe',
    pattern: 'demyelinating',
    normalStudy: false,
    criticalResultCommunicated: true
  });
  assert.equal(gbs.resultClassification, 'critical');
  assert.equal(gbs.abnormalitySeverity, 'major');
  assert.equal(gbs.followUpUrgency, 'critical-alert');
  assert.ok(gbs.firedRules.some((r) => r.ruleId === 'R-CLASS-CRITICAL-01'));
  assert.ok(gbs.flags.some((f) => f.flagId === 'F-CRITICAL-RESULT-001'));

  // Non-diagnostic study -> inconclusive (R-CLASS-INCONCLUSIVE-01, R-SEV-NONE-02, R-FU-RECOMMENDED-02) + high inadequate-technique flag.
  const nonDiag = grade({ studyAdequacy: 'non-diagnostic', normalStudy: false });
  assert.equal(nonDiag.resultClassification, 'inconclusive');
  assert.equal(nonDiag.abnormalitySeverity, 'none');
  assert.equal(nonDiag.reportingCategory, 'indeterminate');
  assert.equal(nonDiag.followUpUrgency, 'recommended');
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
  assert.ok(
    nonDiag.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high')
  );

  // Limited study without impression -> inconclusive (R-CLASS-INCONCLUSIVE-02), medium inadequate-technique flag.
  const limited = grade({ studyAdequacy: 'limited', impression: '', normalStudy: false });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.ok(limited.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
  assert.ok(
    limited.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Complete study without normalStudy flag and without abnormal findings -> normal (R-CLASS-NORMAL-02).
  const noAbnormalFlag = grade({ normalStudy: false });
  assert.equal(noAbnormalFlag.resultClassification, 'normal');
  assert.ok(noAbnormalFlag.firedRules.some((r) => r.ruleId === 'R-CLASS-NORMAL-02'));

  // Mild carpal tunnel syndrome -> abnormal, minor (R-SEV-MINOR-01), R-FU-RECOMMENDED-03.
  const mildCts = grade({
    carpalTunnelSyndrome: true,
    severity: 'mild',
    pattern: 'demyelinating',
    normalStudy: false,
    reportingCategory: ''
  });
  assert.equal(mildCts.resultClassification, 'abnormal');
  assert.equal(mildCts.abnormalitySeverity, 'minor');
  assert.equal(mildCts.followUpUrgency, 'recommended');
  assert.ok(mildCts.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
  assert.ok(mildCts.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));

  // Moderate peripheral neuropathy without findings narrative or request ref -> R-SEV-MODERATE-01, R-FU-RECOMMENDED-01, action + missing-measurement + unexpected-finding flags.
  const moderatePn = grade({
    peripheralNeuropathy: true,
    severity: 'moderate',
    pattern: 'axonal',
    normalStudy: false,
    reportingCategory: '',
    nerveConductionFindings: '',
    emgFindings: '',
    originatingRequestReference: ''
  });
  assert.equal(moderatePn.resultClassification, 'abnormal');
  assert.equal(moderatePn.abnormalitySeverity, 'moderate');
  assert.equal(moderatePn.followUpUrgency, 'recommended');
  assert.ok(moderatePn.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
  assert.ok(moderatePn.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
  assert.ok(moderatePn.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-001'));
  assert.ok(moderatePn.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  assert.ok(moderatePn.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Exercise remaining derived reporting categories.
  assert.equal(
    grade({ radiculopathy: true, severity: 'moderate', normalStudy: false, reportingCategory: '' })
      .reportingCategory,
    'radiculopathy-moderate'
  );
  assert.equal(
    grade({ myopathy: true, severity: 'moderate', normalStudy: false, reportingCategory: '' })
      .reportingCategory,
    'myopathy-moderate'
  );
  assert.equal(
    grade({
      neuromuscularJunctionDisorder: true,
      severity: 'moderate',
      normalStudy: false,
      reportingCategory: ''
    }).reportingCategory,
    'neuromuscular-junction-disorder-moderate'
  );
};

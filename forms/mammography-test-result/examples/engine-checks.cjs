'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-screening-birads-1-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // BI-RADS 0 -> inconclusive (R-CLASS-INCONCLUSIVE-01, R-SEV-NONE-03, R-FU-RECOMMENDED-01).
  const birads0 = grade({ biRadsCategory: '0' });
  assert.equal(birads0.resultClassification, 'inconclusive');
  assert.equal(birads0.abnormalitySeverity, 'none');
  assert.equal(birads0.reportingCategory, 'indeterminate');
  assert.equal(birads0.followUpUrgency, 'recommended');
  assert.equal(birads0.recommendation, 'further-imaging');
  assert.ok(birads0.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
  assert.ok(birads0.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-03'));
  assert.ok(birads0.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));

  // BI-RADS 3 on screening -> abnormal, minor (R-SEV-MINOR-01), short-interval (R-FU-RECOMMENDED-02), discrepancy flag.
  const birads3 = grade({ biRadsCategory: '3', examType: 'screening' });
  assert.equal(birads3.resultClassification, 'abnormal');
  assert.equal(birads3.abnormalitySeverity, 'minor');
  assert.equal(birads3.followUpUrgency, 'recommended');
  assert.ok(birads3.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
  assert.ok(birads3.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
  assert.ok(birads3.flags.some((f) => f.flagId === 'F-DISCREPANCY-001'));

  // BI-RADS 6 -> abnormal (R-CLASS-ABNORMAL-02), major, per-agreed-management (R-FU-RECOMMENDED-03).
  const birads6 = grade({ biRadsCategory: '6', examType: 'diagnostic' });
  assert.equal(birads6.resultClassification, 'abnormal');
  assert.equal(birads6.abnormalitySeverity, 'major');
  assert.equal(birads6.followUpUrgency, 'recommended');
  assert.ok(birads6.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-02'));
  assert.ok(birads6.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));

  // Unassigned BI-RADS + non-diagnostic -> inconclusive (R-CLASS-INCONCLUSIVE-02, R-FU-RECOMMENDED-05) + high inadequate-technique flag.
  const nonDiag = grade({ biRadsCategory: '', examinationAdequacy: 'non-diagnostic' });
  assert.equal(nonDiag.resultClassification, 'inconclusive');
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-05'));
  assert.ok(
    nonDiag.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high')
  );

  // Unassigned BI-RADS + limited without impression -> inconclusive (R-CLASS-INCONCLUSIVE-03) + medium inadequate-technique flag.
  const limited = grade({ biRadsCategory: '', examinationAdequacy: 'limited', impression: '' });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.ok(limited.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-03'));
  assert.ok(
    limited.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Unassigned BI-RADS + structured actionable findings -> R-CLASS-ABNORMAL-03, R-SEV-MODERATE-02, R-FU-RECOMMENDED-04 + symptomatic lump, nipple change, lymphadenopathy, missing measurement, unexpected finding flags.
  const actionable = grade({
    biRadsCategory: '',
    examType: 'diagnostic',
    mass: true,
    skinOrNippleChange: true,
    lymphadenopathy: true,
    largestLesionSizeMm: null,
    originatingRequestReference: ''
  });
  assert.equal(actionable.resultClassification, 'abnormal');
  assert.equal(actionable.abnormalitySeverity, 'moderate');
  assert.equal(actionable.followUpUrgency, 'recommended');
  assert.ok(actionable.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-03'));
  assert.ok(actionable.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-02'));
  assert.ok(actionable.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-04'));
  assert.ok(actionable.flags.some((f) => f.flagId === 'F-BREAST-LUMP-001'));
  assert.ok(actionable.flags.some((f) => f.flagId === 'F-NIPPLE-CHANGE-001'));
  assert.ok(actionable.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-002'));
  assert.ok(actionable.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  assert.ok(actionable.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Unassigned BI-RADS + incidental finding only -> R-CLASS-ABNORMAL-04, R-SEV-MINOR-02, R-FU-RECOMMENDED-06, F-INCIDENTAL-FINDING-001.
  const incidental = grade({ biRadsCategory: '', incidentalFinding: true });
  assert.equal(incidental.resultClassification, 'abnormal');
  assert.equal(incidental.abnormalitySeverity, 'minor');
  assert.equal(incidental.followUpUrgency, 'recommended');
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-04'));
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-02'));
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-06'));
  assert.ok(incidental.flags.some((f) => f.flagId === 'F-INCIDENTAL-FINDING-001'));
};

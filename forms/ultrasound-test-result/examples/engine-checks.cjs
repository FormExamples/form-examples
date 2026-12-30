'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-abdominal-ultrasound-complete');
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

  // Limited by body habitus without impression -> inconclusive (R-CLASS-INCONCLUSIVE-02), medium inadequate-technique flag.
  const limited = grade({ examinationAdequacy: 'limited-body-habitus', impression: '' });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.ok(limited.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
  assert.ok(
    limited.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Simple cyst only -> abnormal, minor (R-SEV-MINOR-02, 'simple-cyst'), R-FU-RECOMMENDED-03.
  const cyst = grade({ cyst: true });
  assert.equal(cyst.resultClassification, 'abnormal');
  assert.equal(cyst.abnormalitySeverity, 'minor');
  assert.equal(cyst.reportingCategory, 'simple-cyst');
  assert.equal(cyst.followUpUrgency, 'recommended');
  assert.ok(cyst.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-02'));
  assert.ok(cyst.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));

  // Incidental finding only -> R-CLASS-ABNORMAL-02, R-SEV-MINOR-01, R-FU-RECOMMENDED-03, F-INCIDENTAL-FINDING-001.
  const incidental = grade({ incidentalFinding: true });
  assert.equal(incidental.resultClassification, 'abnormal');
  assert.equal(incidental.abnormalitySeverity, 'minor');
  assert.equal(incidental.reportingCategory, 'incidental');
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-02'));
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
  assert.ok(incidental.flags.some((f) => f.flagId === 'F-INCIDENTAL-FINDING-001'));

  // Moderate actionable findings (mass without size + hydronephrosis + no request ref) -> R-SEV-MODERATE-01, R-FU-RECOMMENDED-01, flags.
  const moderate = grade({
    massOrLesion: true,
    largestLesionSizeMm: null,
    hydronephrosis: true,
    originatingRequestReference: ''
  });
  assert.equal(moderate.resultClassification, 'abnormal');
  assert.equal(moderate.abnormalitySeverity, 'moderate');
  assert.equal(moderate.reportingCategory, 'actionable-finding');
  assert.equal(moderate.followUpUrgency, 'recommended');
  assert.ok(moderate.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
  assert.ok(moderate.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
  assert.ok(moderate.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-001'));
  assert.ok(moderate.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));
  assert.ok(moderate.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  assert.ok(moderate.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Measurable lesion (10–29 mm) without reportingCategory -> 'measurable-lesion'.
  const measurable = grade({ massOrLesion: true, largestLesionSizeMm: 15, reportingCategory: '' });
  assert.equal(measurable.abnormalitySeverity, 'moderate');
  assert.equal(measurable.reportingCategory, 'measurable-lesion');
};

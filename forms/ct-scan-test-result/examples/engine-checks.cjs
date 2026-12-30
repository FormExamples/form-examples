'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-ct-chest-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Non-diagnostic examination -> inconclusive (R-CLASS-INCONCLUSIVE-01), R-SEV-NONE-02, R-FU-RECOMMENDED-02, high inadequate-technique flag.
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
  assert.ok(limited.flags.some((f) => f.flagId === 'F-MISSING-IMPRESSION-001'));

  // Large lesion (>= 30 mm) without critical finding -> abnormal, major (R-SEV-MAJOR-02), urgent (R-FU-URGENT-01), unexpected-finding flag.
  const largeLesion = grade({
    massOrLesion: true,
    largestLesionSizeMm: 35,
    originatingRequestReference: ''
  });
  assert.equal(largeLesion.resultClassification, 'abnormal');
  assert.equal(largeLesion.abnormalitySeverity, 'major');
  assert.equal(largeLesion.reportingCategory, 'large-lesion');
  assert.equal(largeLesion.followUpUrgency, 'urgent');
  assert.equal(largeLesion.recommendation, 'specialist-referral');
  assert.ok(largeLesion.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-01'));
  assert.ok(largeLesion.firedRules.some((r) => r.ruleId === 'R-SEV-MAJOR-02'));
  assert.ok(largeLesion.firedRules.some((r) => r.ruleId === 'R-FU-URGENT-01'));
  assert.ok(largeLesion.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Actionable moderate findings without measurement -> R-SEV-MODERATE-01, R-FU-RECOMMENDED-01, acute + urgent-referral + missing-measurement flags.
  const moderate = grade({
    massOrLesion: true,
    largestLesionSizeMm: null,
    acuteFinding: true,
    obstruction: true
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

  // Measurable lesion (10–29 mm) -> moderate with reportingCategory 'measurable-lesion'.
  const measurable = grade({ massOrLesion: true, largestLesionSizeMm: 15 });
  assert.equal(measurable.abnormalitySeverity, 'moderate');
  assert.equal(measurable.reportingCategory, 'measurable-lesion');
};
